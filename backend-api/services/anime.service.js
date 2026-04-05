const knex = require('../database/knex');
const ApiError = require('../api-error');
const axios = require('axios');


/**
 * Helper function to clean the synopsis text from Jikan.
 * Removes the "[Written by MAL Rewrite]" credit.
 * @param {string} synopsis - The original synopsis text.
 * @returns {string} The cleaned synopsis text.
 */
function cleanSynopsis(synopsis) {
    if (!synopsis) {
        return null;
    }
    return synopsis.replace(/\[Written by MAL Rewrite\]/g, '').trim();
}

/**
 * Helper function to check if an anime from Jikan is NSFW.
 * @param {object} jikanAnime - The anime object from the Jikan API response.
 * @returns {boolean} - True if the anime is NSFW, false otherwise.
 */
function isNsfw(jikanAnime) {
    const hasNsfwGenre = jikanAnime.genres?.some((genre) => genre.name.toLowerCase() === 'hentai');
    const hasNsfwRating = jikanAnime.rating?.toLowerCase().includes('hentai');
    return hasNsfwGenre || hasNsfwRating;
}

/**
 * Helper function to handle saving taxonomies (genres, themes, demographics).
 */
async function linkTaxonomy(trx, animeId, taxonomyData, taxonomyTable, linkTable, linkColumn) {
    if (!taxonomyData || taxonomyData.length === 0) {
        return;
    }
    const namesToInsert = taxonomyData.map((item) => ({ name: item.name }));
    const insertedTaxonomies = await trx(taxonomyTable).insert(namesToInsert).onConflict('name').merge().returning('id');
    const linksToInsert = insertedTaxonomies.map((taxonomy) => ({
        anime_id: animeId,
        [linkColumn]: taxonomy.id,
    }));
    await trx(linkTable).where({ anime_id: animeId }).del();
    await trx(linkTable).insert(linksToInsert);
}

/**
 * Helper: Takes a Jikan anime object and saves/updates it in the database.
 */
async function saveOrUpdateAnime(jikanAnime) {
    if (!jikanAnime || isNsfw(jikanAnime)) {
        return null; // Skip NSFW or invalid entries
    }

    const savedAnime = await knex.transaction(async (trx) => {
        const animeToInsert = {
            mal_id: jikanAnime.mal_id,
            title: jikanAnime.title,
            synopsis: cleanSynopsis(jikanAnime.synopsis), // Cleaned synopsis
            status: jikanAnime.status,
            rating: jikanAnime.rating,
            score: jikanAnime.score,
            rank: jikanAnime.rank,
            popularity: jikanAnime.popularity,
            members: jikanAnime.members,
            favorites: jikanAnime.favorites,
            season: jikanAnime.season,
            year: jikanAnime.year,
            trailer_url: jikanAnime.trailer?.url,
            cover_image: jikanAnime.images?.jpg?.large_image_url || jikanAnime.images?.jpg?.image_url,
            studio: jikanAnime.studios?.[0]?.name,
            source: jikanAnime.source,
            episodes: jikanAnime.episodes,
            duration: jikanAnime.duration,
            aired_from: jikanAnime.aired?.from,
            aired_to: jikanAnime.aired?.to,
        };

        const [insertedAnime] = await trx('animes').insert(animeToInsert).onConflict('mal_id').merge().returning('*');

        await linkTaxonomy(trx, insertedAnime.id, jikanAnime.genres, 'genres', 'anime_genres', 'genre_id');
        await linkTaxonomy(trx, insertedAnime.id, jikanAnime.themes, 'themes', 'anime_themes', 'theme_id');
        await linkTaxonomy(trx, insertedAnime.id, jikanAnime.demographics, 'demographics', 'anime_demographics', 'demographic_id');

        return insertedAnime;
    });

    return savedAnime;
}

/**
 * Fetches all anime for a given season from Jikan and saves them to the database.
 * This is a long-running process and is intended for admin use.
 * @param {number} year - The year of the season.
 * @param {string} season - The season (winter, spring, summer, fall).
 */
async function addAnimeBySeason(year, season) {
    let page = 1;
    let hasNextPage = true;
    let totalProcessed = 0;

    console.log(`Starting to fetch anime for ${season} ${year}...`);

    while (hasNextPage) {
        try {
            const response = await axios.get(`https://api.jikan.moe/v4/seasons/${year}/${season}`, {
                params: { page },
            });

            const animeList = response.data.data;
            hasNextPage = response.data.pagination.has_next_page;

            if (!animeList || animeList.length === 0) {
                break; 
            }

            for (const anime of animeList) {
                await saveOrUpdateAnime(anime);
                totalProcessed++;
            }
            
            console.log(`Processed page ${page} for ${season} ${year}. Total processed so far: ${totalProcessed}`);
            page++; 
            
            if(hasNextPage) {
                await new Promise(resolve => setTimeout(resolve, 500)); 
            }

        } catch (error) {
            console.error(`Failed to fetch or process page ${page} for ${season} ${year}:`, error.message);
            hasNextPage = false; 
        }
    }
    console.log(`Finished fetching for ${season} ${year}. A total of ${totalProcessed} anime were processed.`);
}


async function getAllAnimes(filters) {
    const { page = 1, limit = 10, genre, theme, demographic, status, season, year, studio, sort_by = 'popularity', sort_order = 'asc' } = filters;
    const offset = (page - 1) * limit;
    let query = knex('animes');

    if (genre) query.join('anime_genres', 'animes.id', 'anime_genres.anime_id').join('genres', 'anime_genres.genre_id', 'genres.id').where('genres.name', 'ilike', `%${genre}%`);
    if (theme) query.join('anime_themes', 'animes.id', 'anime_themes.anime_id').join('themes', 'anime_themes.theme_id', 'themes.id').where('themes.name', 'ilike', `%${theme}%`);
    if (demographic) query.join('anime_demographics', 'animes.id', 'anime_demographics.anime_id').join('demographics', 'anime_demographics.demographic_id', 'demographics.id').where('demographics.name', 'ilike', `%${demographic}%`);
    if (status) query.where('animes.status', 'ilike', `%${status}%`);
    if (season) query.where('animes.season', 'ilike', `%${season}%`);
    if (year) query.where('animes.year', year);
    if (studio) query.where('animes.studio', 'ilike', `%${studio}%`);

    query.whereNotIn('animes.id', function () {
        this.select('anime_genres.anime_id').from('anime_genres').join('genres', 'anime_genres.genre_id', 'genres.id').where('genres.name', 'Hentai');
    }).andWhere('animes.rating', 'not ilike', '%Hentai%');

    const countQuery = query.clone();
    const totalAnimesResult = await countQuery.countDistinct('animes.id as total').first();
    const total = parseInt(totalAnimesResult.total, 10);

    const animes = await query.distinct('animes.*').orderBy(sort_by, sort_order).limit(limit).offset(offset);

    return { animes, pagination: { page: Number(page), limit: Number(limit), total_animes: total, total_pages: Math.ceil(total / limit) } };
}

async function getAnimeById(id) {
    const [anime, genres, themes, demographics] = await Promise.all([knex('animes').where({ id }).first(), knex('anime_genres').join('genres', 'anime_genres.genre_id', 'genres.id').where('anime_genres.anime_id', id).select('genres.name'), knex('anime_themes').join('themes', 'anime_themes.theme_id', 'themes.id').where('anime_themes.anime_id', id).select('themes.name'), knex('anime_demographics').join('demographics', 'anime_demographics.demographic_id', 'demographics.id').where('anime_demographics.anime_id', id).select('demographics.name')]);
    if (!anime) throw new ApiError(404, 'Anime not found');
    anime.genres = genres.map((g) => g.name);
    anime.themes = themes.map((t) => t.name);
    anime.demographics = demographics.map((d) => d.name);
    return { anime };
}

async function searchAnimes(query) {
    const animes = await knex('animes').where('title', 'ilike', `%${query}%`).whereNotIn('id', function () { this.select('anime_genres.anime_id').from('anime_genres').join('genres', 'anime_genres.genre_id', 'genres.id').where('genres.name', 'Hentai'); }).andWhere('rating', 'not ilike', '%Hentai%').select('*');
    if (animes.length > 0) return { animes, source: 'database' };
    try {
        const jikanResponse = await axios.get(`https://api.jikan.moe/v4/anime?q=${encodeURIComponent(query)}`);
        const jikanAnimes = jikanResponse.data.data;
        if (!jikanAnimes || jikanAnimes.length === 0) return { animes: [], source: 'jikan_api' };
        
        const sfwJikanAnimes = jikanAnimes.filter((anime) => !isNsfw(anime));
        const uniqueJikanAnimes = Array.from(new Map(sfwJikanAnimes.map((anime) => [anime.mal_id, anime])).values());
        
        const savedAnimes = await Promise.all(uniqueJikanAnimes.map(saveOrUpdateAnime));
        
        return { animes: savedAnimes.filter(a => a), source: 'jikan_api' };
    } catch (error) {
        console.error('Jikan API request or DB transaction failed:', error.message);
        throw new ApiError(502, 'Failed to fetch or save data from external API.');
    }
}

async function getAndSaveAnimeByMalId(malId) {
    let anime = await knex('animes').where({ mal_id: malId }).first();
    if (anime) return { anime, source: 'database' };
    try {
        const jikanResponse = await axios.get(`https://api.jikan.moe/v4/anime/${malId}`);
        const jikanAnime = jikanResponse.data.data;
        if (!jikanAnime) throw new ApiError(404, `Anime with MAL ID '${malId}' not found.`);
        if (isNsfw(jikanAnime)) throw new ApiError(403, 'This content is not permitted.');
        
        const savedAnime = await saveOrUpdateAnime(jikanAnime);
        
        return { anime: savedAnime, source: 'jikan_api' };
    } catch (error) {
        if (error.isAxiosError && error.response?.status === 404) throw new ApiError(404, `Anime with MAL ID '${malId}' not found on the external API.`);
        if (error instanceof ApiError) throw error;
        console.error('Jikan API request or DB transaction failed:', error.message);
        throw new ApiError(502, 'Failed to fetch or save data from the external API.');
    }
}

async function deleteAnimeById(id) {
    const anime = await knex('animes').where({ id }).first();
    if (!anime) throw new ApiError(404, 'Anime not found');
    await knex('animes').where({ id }).del();
    return anime;
}

async function updateSingleAnime(malId) {
    try {
        const response = await axios.get(`https://api.jikan.moe/v4/anime/${malId}`);
        const updatedAnime = await saveOrUpdateAnime(response.data.data);
        if (!updatedAnime) throw new ApiError(404, `Anime with MAL ID ${malId} is NSFW or could not be processed.`);
        return { updated: 1, anime: updatedAnime };
    } catch (error) {
        if (error.isAxiosError && error.response?.status === 404) throw new ApiError(404, `Anime with MAL ID ${malId} not found on Jikan.`);
        throw error;
    }
}

async function updateAllAnime() {
    let updatedCount = 0;
    const allMalIds = await knex('animes').select('mal_id');
    for (const { mal_id } of allMalIds) {
        try {
            await updateSingleAnime(mal_id);
            updatedCount++;
        } catch (error) {
            console.warn(`Skipping update for MAL ID ${mal_id}: ${error.message}`);
        }
        await new Promise(resolve => setTimeout(resolve, 1000));
    }
    return { updated: updatedCount };
}

/**
 * HELPER: Extracts a more robust base title from a full anime title.
 * This version is better at handling movies, specials, and varied naming conventions.
 * @param {string} title The full anime title.
 * @returns {string} The simplified base title.
 */
function getBaseTitle(title) {
    if (!title) return '';

    // First, try to find a known franchise name that is a substring of the title
    const knownFranchises = ["One Piece", "Dragon Ball", "Naruto", "Bleach", "Gintama", "Monogatari"];
    const knownFranchise = knownFranchises.find(f => title.includes(f));
    if (knownFranchise) {
        return knownFranchise;
    }

    // If not a known major franchise, use a more aggressive regex to clean the title
    return title
        .replace(/(Season|Part|Cour|The Final Season|\d(st|nd|rd|th)|(S|s)\d+|\bII\b|\bIII\b|\bIV\b|\bV\b).*$/i, '')
        .replace(/:(.*)$/, '') 
        .replace(/\(.*\)/, '') 
        .replace(/Movie|Film|Special|OVA|ONA/i, '') 
        .trim();
}


/**
 * A much smarter function to get related anime.
 * It prioritizes sequels/prequels and then finds anime with the most shared genres/themes.
 * @param {number} animeId - The internal DB ID of the anime.
 * @returns {Promise<object>} An object containing the list of related anime.
 */
async function getRelatedAnime(animeId) {
    const limit = 20;

    const originalAnime = await knex('animes').where({ id: animeId }).first();
    if (!originalAnime) {
        throw new ApiError(404, 'Original anime not found.');
    }

    const foundIds = new Set([originalAnime.id]);
    let relatedAnimes = [];

    // --- Priority 1: Find sequels/prequels by matching the base title ---
    const baseTitle = getBaseTitle(originalAnime.title);
    if (baseTitle) {
        const titleMatches = await knex('animes')
            .where('title', 'ilike', `${baseTitle}%`)
            .whereNot('id', originalAnime.id) 
            .whereNotIn('rating', ['Rx - Hentai'])
            .orderBy('year', 'desc') 
            .limit(limit);

        relatedAnimes.push(...titleMatches);
        titleMatches.forEach(anime => foundIds.add(anime.id));
    }

    // --- Priority 2: Find by shared genres and themes if we still need more ---
    if (relatedAnimes.length < limit) {
        const remainingLimit = limit - relatedAnimes.length;

        const [genres, themes, demographics] = await Promise.all([
            knex('anime_genres').where({ anime_id: originalAnime.id }).select('genre_id'),
            knex('anime_themes').where({ anime_id: originalAnime.id }).select('theme_id'),
            knex('anime_demographics').where({ anime_id: originalAnime.id }).select('demographic_id')
        ]);

        const genreIds = genres.map(g => g.genre_id);
        const themeIds = themes.map(t => t.theme_id);
        const demographicIds = demographics.map(d => d.demographic_id); 

        if (genreIds.length > 0 || themeIds.length > 0 || demographicIds.length > 0) {
            const fallbackMatches = await knex('animes')
                .select('animes.*',
                    knex.raw('count(distinct case when ag.genre_id = ANY(?) then ag.genre_id end) + count(distinct case when at.theme_id = ANY(?) then at.theme_id end) + count(distinct case when ad.demographic_id = ANY(?) then ad.demographic_id end) as shared_tags', [genreIds, themeIds, demographicIds])
                )
                .leftJoin('anime_genres as ag', 'animes.id', 'ag.anime_id')
                .leftJoin('anime_themes as at', 'animes.id', 'at.anime_id')
                .leftJoin('anime_demographics as ad', 'animes.id', 'ad.anime_id') 
                .where(function() {
                    this.whereIn('ag.genre_id', genreIds)
                        .orWhereIn('at.theme_id', themeIds)
                        .orWhereIn('ad.demographic_id', demographicIds); 
                })
                .whereNotIn('animes.id', Array.from(foundIds)) 
                .whereNotIn('animes.rating', ['Rx - Hentai'])
                .groupBy('animes.id')
                .orderBy('shared_tags', 'desc') 
                .orderBy('popularity', 'asc')
                .limit(remainingLimit);

            relatedAnimes.push(...fallbackMatches);
        }
    }

    return { animes: relatedAnimes.slice(0, limit) };
}

module.exports = {
    getAllAnimes,
    getAnimeById,
    searchAnimes,
    deleteAnimeById,
    getAndSaveAnimeByMalId,
    updateSingleAnime,
    updateAllAnime,
    addAnimeBySeason,
    getRelatedAnime
};
