<!-- src/components/FilterPanel.vue -->
<template>
    <div class="bg-gray-800/50 backdrop-blur-sm border border-gray-700 p-4 rounded-lg mb-8">
        <div class="flex justify-between items-center mb-4">
            <h3 class="text-xl font-semibold text-white">Filter & Sort</h3>
        </div>
        <div class="space-y-4">
            <!-- Top Row: Main Filters -->
            <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                <!-- Genre Filter -->
                <div>
                    <label for="genre" class="block text-sm font-medium text-gray-300 mb-1">Genre</label>
                    <select id="genre" v-model="activeFilters.genre"
                        class="appearance-none w-full pl-3 pr-10 py-2 text-white bg-gray-700 border border-gray-600 rounded-md focus:border-blue-500 focus:ring-blue-500">
                        <option :value="null">All Genres</option>
                        <option v-for="genre in genres" :key="genre" :value="genre">{{ genre }}</option>
                    </select>
                </div>

                <!-- Theme Filter -->
                <div>
                    <label for="theme" class="block text-sm font-medium text-gray-300 mb-1">Theme</label>
                    <select id="theme" v-model="activeFilters.theme"
                        class="appearance-none w-full pl-3 pr-10 py-2 text-white bg-gray-700 border border-gray-600 rounded-md focus:border-blue-500 focus:ring-blue-500">
                        <option :value="null">All Themes</option>
                        <option v-for="theme in themes" :key="theme" :value="theme">{{ theme }}</option>
                    </select>
                </div>

                <!-- Demographic Filter -->
                <div>
                    <label for="demographic" class="block text-sm font-medium text-gray-300 mb-1">Demographic</label>
                    <select id="demographic" v-model="activeFilters.demographic"
                        class="appearance-none w-full pl-3 pr-10 py-2 text-white bg-gray-700 border border-gray-600 rounded-md focus:border-blue-500 focus:ring-blue-500">
                        <option :value="null">All</option>
                        <option v-for="demographic in demographics" :key="demographic" :value="demographic">{{
                            demographic
                            }}
                        </option>
                    </select>
                </div>

                <!-- Status Filter -->
                <div>
                    <label for="status" class="block text-sm font-medium text-gray-300 mb-1">Status</label>
                    <select id="status" v-model="activeFilters.status"
                        class="appearance-none w-full pl-3 pr-10 py-2 text-white bg-gray-700 border border-gray-600 rounded-md focus:border-blue-500 focus:ring-blue-500">
                        <option :value="null">All Statuses</option>
                        <option v-for="status in statuses" :key="status" :value="status">{{ status }}</option>
                    </select>
                </div>

                <!-- Season Filter -->
                <div>
                    <label for="season" class="block text-sm font-medium text-gray-300 mb-1">Season</label>
                    <select id="season" v-model="activeFilters.season"
                        class="appearance-none w-full pl-3 pr-10 py-2 text-white bg-gray-700 border border-gray-600 rounded-md focus:border-blue-500 focus:ring-blue-500">
                        <option :value="null">All Seasons</option>
                        <option v-for="s in seasons" :key="s" :value="s">{{ s.charAt(0).toUpperCase() + s.slice(1) }}
                        </option>
                    </select>
                </div>

                <!-- Year Filter -->
                <div>
                    <label for="year" class="block text-sm font-medium text-gray-300 mb-1">Year</label>
                    <select id="year" v-model="activeFilters.year"
                        class="appearance-none w-full pl-3 pr-10 py-2 text-white bg-gray-700 border border-gray-600 rounded-md focus:border-blue-500 focus:ring-blue-500">
                        <option :value="null">All Years</option>
                        <option v-for="year in yearOptions" :key="year" :value="year">{{ year }}</option>
                    </select>
                </div>
            </div>
            <!-- Bottom Row: Sorting and Actions -->
            <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
                <!-- Sort By Filter -->
                <div>
                    <label for="sort_by" class="block text-sm font-medium text-gray-300 mb-1">Sort By</label>
                    <select id="sort_by" v-model="activeFilters.sort_by"
                        class="appearance-none w-full pl-3 pr-10 py-2 text-white bg-gray-700 border border-gray-600 rounded-md focus:border-blue-500 focus:ring-blue-500">
                        <option value="popularity">Popularity</option>
                        <option value="rank">Rank</option>
                        <option value="score">Score</option>
                        <option value="members">Members</option>
                        <option value="favorites">Favorites</option>
                        <option value="title">Title</option>
                    </select>
                </div>

                <!-- Sort Order Filter -->
                <div>
                    <label for="sort_order" class="block text-sm font-medium text-gray-300 mb-1">Order</label>
                    <select id="sort_order" v-model="activeFilters.sort_order"
                        class="appearance-none w-full pl-3 pr-10 py-2 text-white bg-gray-700 border border-gray-600 rounded-md focus:border-blue-500 focus:ring-blue-500">
                        <option value="asc">Ascending</option>
                        <option value="desc">Descending</option>
                    </select>
                </div>

                <!-- Studio Filter -->
                <div>
                    <label for="studio" class="block text-sm font-medium text-gray-300 mb-1">Studio</label>
                    <input type="text" id="studio" v-model="activeFilters.studio" placeholder="e.g., Madhouse"
                        class="w-full px-3 py-2 text-white bg-gray-700 border border-gray-600 rounded-md focus:border-blue-500 focus:ring-blue-500">
                </div>

                <!-- Action Buttons -->
                <div class="flex items-end space-x-2 lg:col-span-2">
                    <button @click="applyFilters"
                        class="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-md transition-colors">
                        Apply
                    </button>
                    <button @click="resetFilters"
                        class="w-full bg-gray-600 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded-md transition-colors">
                        Reset
                    </button>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup>
import { useFilters } from '../composables/useFilters.js';

const { activeFilters, applyFilters, resetFilters } = useFilters();

const genres = ["Action", "Adventure", "Avant Garde", "Award Winning", "Boys Love", "Comedy", "Drama", "Fantasy", "Girls Love", "Gourmet", "Horror", "Mystery", "Romance", "Sci-Fi", "Slice of Life", "Sports", "Supernatural", "Suspense"];
const themes = ["Adult Cast", "Anthropomorphic", "CGDCT", "Childcare", "Combat Sports", "Crossdressing", "Delinquents", "Detective", "Educational", "Gag Humor", "Gore", "Harem", "High Stakes Game", "Historical", "Idols (Female)", "Idols (Male)", "Isekai", "Iyashikei", "Love Polygon", "Magical Sex Shift", "Mahou Shoujo", "Martial Arts", "Mecha", "Military", "Music", "Mythology", "Organized Crime", "Otaku Culture", "Parody", "Performing Arts", "Pets", "Psychological", "Racing", "Reincarnation", "Reverse Harem", "Romantic Subtext", "Samurai", "School", "Showbiz", "Space", "Strategy Game", "Super Power", "Survival", "Team Sports", "Time Travel", "Vampire", "Video Game", "Visual Arts", "Workplace"];
const demographics = ["Shounen", "Shoujo", "Seinen", "Josei", "Kids"];
const statuses = ["Finished Airing", "Currently Airing", "Not yet aired"];
const seasons = ["spring", "summer", "fall", "winter"];

const generateYearOptions = () => {
    const currentYear = new Date().getFullYear();
    const years = [];
    for (let year = currentYear; year >= 1990; year--) {
        years.push(year);
    }
    return years;
};
const yearOptions = generateYearOptions();

</script>
