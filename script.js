// Music Player Application - Spotify Style
class MusicPlayer {
    constructor() {
        // Audio element
        this.audio = document.getElementById('audioPlayer');

        // UI Elements
        this.playBtn = document.getElementById('playBtn');
        this.prevBtn = document.getElementById('prevBtn');
        this.nextBtn = document.getElementById('nextBtn');
        this.shuffleBtn = document.getElementById('shuffleBtn');
        this.repeatBtn = document.getElementById('repeatBtn');
        this.volumeSlider = document.getElementById('volumeSlider');
        this.progressSlider = document.getElementById('progressSlider');
        this.progressFill = document.getElementById('progressFill');
        this.currentTimeEl = document.getElementById('currentTime');
        this.durationEl = document.getElementById('duration');
        this.songTitleLarge = document.getElementById('songTitleLarge');
        this.artistNameLarge = document.getElementById('artistNameLarge');
        this.albumCoverSmall = document.getElementById('albumCoverSmall');
        this.volumeValue = document.getElementById('volumeValue');
        this.playlistEl = document.getElementById('playlist');
        this.songSearch = document.getElementById('songSearch');
        this.playlistsList = document.getElementById('playlistsList');
        this.createPlaylistBtn = document.getElementById('createPlaylistBtn');
        this.playlistSearch = document.getElementById('playlistSearch');
        this.viewList = document.getElementById('viewList');
        this.viewGrid = document.getElementById('viewGrid');
        this.sectionTitle = document.getElementById('sectionTitle');
        this.popularList = document.getElementById('popularList');

        // Player state
        this.currentSongIndex = 0;
        this.isPlaying = false;
        this.shuffle = false;
        this.repeat = 0; // 0: no repeat, 1: repeat all, 2: repeat one
        this.isUserSeeking = false;
        this.viewMode = 'list'; // 'list' or 'grid'
        this.currentPlaylist = 'all-songs';
        this.searchQuery = '';

        // All songs library
        this.allSongs = [
            { id: 1, title: 'Midnight Dreams', artist: 'Luna Wave', duration: 245, url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3', color: '#1DB954' },
            { id: 2, title: 'Electric Hearts', artist: 'Neon Lights', duration: 198, url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3', color: '#1ed760' },
            { id: 3, title: 'Golden Sunset', artist: 'Amber Sky', duration: 267, url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3', color: '#1DB954' },
            { id: 4, title: 'Ocean Waves', artist: 'Deep Blue', duration: 215, url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3', color: '#1ed760' },
            { id: 5, title: 'Cosmic Journey', artist: 'Star Dust', duration: 289, url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3', color: '#1DB954' },
            { id: 6, title: 'Summer Breeze', artist: 'Tropical Vibes', duration: 203, url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3', color: '#1ed760' },
            { id: 7, title: 'Urban Nights', artist: 'City Lights', duration: 256, url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3', color: '#1DB954' },
            { id: 8, title: 'Nature Calls', artist: 'Forest Sound', duration: 224, url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3', color: '#1ed760' }
        ];

        this.popularSongs = [
            { id: 2, title: 'Electric Hearts', artist: 'Neon Lights', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3', color: '#1ed760' },
            { id: 4, title: 'Ocean Waves', artist: 'Deep Blue', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3', color: '#1DB954' },
            { id: 5, title: 'Cosmic Journey', artist: 'Star Dust', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3', color: '#1ed760' },
            { id: 7, title: 'Urban Nights', artist: 'City Lights', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3', color: '#1DB954' }
        ];

        // Playlists
        this.playlists = [
            { id: 'liked', name: 'Liked Songs', songIds: [1, 3, 5], icon: '♥' },
            { id: 'recent', name: 'Recently Played', songIds: [1, 2, 3, 4], icon: '⏱' },
            { id: 'chill', name: 'Chill Vibes', songIds: [1, 4, 5], icon: '☁' },
            { id: 'workout', name: 'Workout Mix', songIds: [2, 3, 6, 7], icon: '💪' }
        ];

        this.playlist = this.allSongs;
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.renderPlaylists();
        this.renderPopularSongs();
        this.renderPlaylist();
        this.setVolume(70);
        this.loadSong(0);
    }

    setupEventListeners() {
        // Play/Pause
        this.playBtn.addEventListener('click', () => this.togglePlay());

        // Next/Previous
        this.nextBtn.addEventListener('click', () => this.nextSong());
        this.prevBtn.addEventListener('click', () => this.previousSong());

        // Shuffle and Repeat
        this.shuffleBtn.addEventListener('click', () => this.toggleShuffle());
        this.repeatBtn.addEventListener('click', () => this.toggleRepeat());

        // Volume
        this.volumeSlider.addEventListener('input', (e) => this.setVolume(e.target.value));

        // Progress
        this.progressSlider.addEventListener('mousedown', () => { this.isUserSeeking = true; });
        this.progressSlider.addEventListener('mouseup', (e) => {
            this.isUserSeeking = false;
            const percent = e.target.value / 100;
            this.audio.currentTime = percent * this.audio.duration;
        });

        // Search
        this.songSearch.addEventListener('input', (e) => this.handleSearch(e.target.value));

        // Playlist creation
        this.createPlaylistBtn.addEventListener('click', () => this.createNewPlaylist());

        // View modes
        this.viewList.addEventListener('click', () => this.setViewMode('list'));
        this.viewGrid.addEventListener('click', () => this.setViewMode('grid'));

        // Audio events
        this.audio.addEventListener('timeupdate', () => this.updateProgress());
        this.audio.addEventListener('ended', () => this.handleSongEnd());
        this.audio.addEventListener('loadedmetadata', () => this.updateDuration());
        this.audio.addEventListener('play', () => {
            this.isPlaying = true;
            this.updatePlayButton();
        });
        this.audio.addEventListener('pause', () => {
            this.isPlaying = false;
            this.updatePlayButton();
        });
    }

    handleSearch(query) {
        this.searchQuery = query.toLowerCase();
        this.renderPlaylist();
    }

    getFilteredPlaylist() {
        if (!this.searchQuery) {
            return this.playlist;
        }
        return this.playlist.filter(song =>
            song.title.toLowerCase().includes(this.searchQuery) ||
            song.artist.toLowerCase().includes(this.searchQuery)
        );
    }

    createNewPlaylist() {
        const name = this.playlistSearch.value.trim();
        if (!name) return;
        
        const newPlaylist = {
            id: Date.now().toString(),
            name: name,
            songIds: [],
            icon: '🎵'
        };
        
        this.playlists.push(newPlaylist);
        this.playlistSearch.value = '';
        this.renderPlaylists();
    }

    renderPlaylists() {
        this.playlistsList.innerHTML = '';
        
        // Add "All Songs" option
        const allSongsItem = document.createElement('div');
        allSongsItem.className = 'playlist-item-sidebar' + (this.currentPlaylist === 'all-songs' ? ' active' : '');
        allSongsItem.innerHTML = `
            <svg viewBox="0 0 24 24" fill="currentColor">
                <path d="M21 16.5c0 .5-.5 1-1 1h-1v2.5c0 .83-.67 1.5-1.5 1.5S16 20.33 16 19.5V17h-4v2.5c0 .83-.67 1.5-1.5 1.5S9 20.33 9 19.5V17H8c-.5 0-1-.5-1-1v-5H4V7c0-.5.5-1 1-1h16c.5 0 1 .5 1 1v3h1v5.5z"/>
            </svg>
            <span>All Songs</span>
        `;
        allSongsItem.addEventListener('click', () => this.selectPlaylist('all-songs', this.allSongs));
        this.playlistsList.appendChild(allSongsItem);
        
        // Add user playlists
        this.playlists.forEach(playlist => {
            const item = document.createElement('div');
            item.className = 'playlist-item-sidebar' + (this.currentPlaylist === playlist.id ? ' active' : '');
            item.innerHTML = `
                <span>${playlist.icon}</span>
                <span>${playlist.name}</span>
            `;
            item.addEventListener('click', () => this.selectPlaylist(playlist.id, this.getPlaylistSongs(playlist)));
            this.playlistsList.appendChild(item);
        });
    }

    getPlaylistSongs(playlist) {
        return this.allSongs.filter(song => playlist.songIds.includes(song.id));
    }

    selectPlaylist(playlistId, songs) {
        this.currentPlaylist = playlistId;
        this.playlist = songs.length > 0 ? songs : this.allSongs;
        this.searchQuery = '';
        this.songSearch.value = '';
        
        if (playlistId === 'all-songs') {
            this.sectionTitle.textContent = 'All Songs';
        } else {
            const playlist = this.playlists.find(p => p.id === playlistId);
            this.sectionTitle.textContent = playlist?.name || 'Playlist';
        }
        
        this.renderPlaylists();
        this.renderPlaylist();
        this.loadSong(0);
    }

    setViewMode(mode) {
        this.viewMode = mode;
        this.viewList.classList.toggle('active', mode === 'list');
        this.viewGrid.classList.toggle('active', mode === 'grid');
        this.playlistEl.style.display = mode === 'grid' ? 'grid' : 'flex';
        this.playlistEl.style.gridTemplateColumns = mode === 'grid' ? 'repeat(auto-fill, minmax(150px, 1fr))' : 'auto';
    }

    loadSong(index) {
        const filteredPlaylist = this.getFilteredPlaylist();
        if (filteredPlaylist.length === 0) return;
        
        const song = filteredPlaylist[index % filteredPlaylist.length];
        this.currentSongIndex = index;
        this.audio.src = song.url;
        this.songTitleLarge.textContent = song.title;
        this.artistNameLarge.textContent = song.artist;
        this.albumCoverSmall.style.background = `linear-gradient(135deg, ${song.color} 0%, ${this.shadeColor(song.color, -20)} 100%)`;
        this.updatePlaylistUI();
    }

    shadeColor(color, percent) {
        const num = parseInt(color.replace('#', ''), 16);
        const amt = Math.round(2.55 * percent);
        const R = (num >> 16) + amt;
        const G = (num >> 8 & 0x00FF) + amt;
        const B = (num & 0x0000FF) + amt;
        return '#' + (0x1000000 + (R < 255 ? R < 1 ? 0 : R : 255) * 0x10000 +
            (G < 255 ? G < 1 ? 0 : G : 255) * 0x100 +
            (B < 255 ? B < 1 ? 0 : B : 255))
            .toString(16).slice(1);
    }

    togglePlay() {
        if (this.isPlaying) {
            this.audio.pause();
        } else {
            this.audio.play();
        }
    }

    nextSong() {
        const filteredPlaylist = this.getFilteredPlaylist();
        if (filteredPlaylist.length === 0) return;
        
        if (this.shuffle) {
            this.currentSongIndex = Math.floor(Math.random() * filteredPlaylist.length);
        } else {
            this.currentSongIndex = (this.currentSongIndex + 1) % filteredPlaylist.length;
        }
        this.loadSong(this.currentSongIndex);
        this.audio.play();
    }

    previousSong() {
        const filteredPlaylist = this.getFilteredPlaylist();
        if (filteredPlaylist.length === 0) return;
        
        if (this.currentSongIndex > 0) {
            this.currentSongIndex--;
        } else {
            this.currentSongIndex = filteredPlaylist.length - 1;
        }
        this.loadSong(this.currentSongIndex);
        this.audio.play();
    }

    toggleShuffle() {
        this.shuffle = !this.shuffle;
        this.shuffleBtn.classList.toggle('active', this.shuffle);
    }

    toggleRepeat() {
        this.repeat = (this.repeat + 1) % 3;
        if (this.repeat === 0) {
            this.repeatBtn.classList.remove('active');
        } else {
            this.repeatBtn.classList.add('active');
        }
    }

    handleSongEnd() {
        if (this.repeat === 2) {
            this.audio.currentTime = 0;
            this.audio.play();
        } else {
            this.nextSong();
        }
    }

    setVolume(value) {
        this.audio.volume = value / 100;
        this.volumeValue.textContent = Math.round(value) + '%';
    }

    updateProgress() {
        if (!this.isUserSeeking && this.audio.duration) {
            const percent = (this.audio.currentTime / this.audio.duration) * 100;
            this.progressFill.style.width = percent + '%';
            this.progressSlider.value = percent;
        }
        this.currentTimeEl.textContent = this.formatTime(this.audio.currentTime);
    }

    updateDuration() {
        this.durationEl.textContent = this.formatTime(this.audio.duration);
    }

    updatePlayButton() {
        const playIcon = this.playBtn.querySelector('.play-icon');
        const pauseIcon = this.playBtn.querySelector('.pause-icon');

        if (this.isPlaying) {
            playIcon.style.display = 'none';
            pauseIcon.style.display = 'block';
        } else {
            playIcon.style.display = 'block';
            pauseIcon.style.display = 'none';
        }
    }

    formatTime(seconds) {
        if (!seconds || isNaN(seconds)) return '0:00';
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
    }

    renderPlaylist() {
        const filteredPlaylist = this.getFilteredPlaylist();
        this.playlistEl.innerHTML = '';
        
        if (filteredPlaylist.length === 0) {
            this.playlistEl.innerHTML = `
                <div class="empty-state">
                    <div class="empty-state-icon">🎵</div>
                    <div class="empty-state-text">No songs found</div>
                </div>
            `;
            return;
        }
        
        filteredPlaylist.forEach((song, index) => {
            const item = document.createElement('div');
            item.className = 'playlist-item';
            item.innerHTML = `
                <span class="playlist-item-number">${index + 1}</span>
                <div class="playlist-item-info">
                    <div class="playlist-item-title">${song.title}</div>
                    <div class="playlist-item-artist">${song.artist}</div>
                </div>
                <span class="playlist-item-duration">${this.formatTime(song.duration)}</span>
            `;
            item.addEventListener('click', () => {
                this.currentSongIndex = index;
                this.loadSong(index);
                this.audio.play();
            });
            this.playlistEl.appendChild(item);
        });
    }

    renderPopularSongs() {
        this.popularList.innerHTML = '';
        this.popularSongs.forEach(song => {
            const card = document.createElement('div');
            card.className = 'popular-card';
            card.innerHTML = `
                <div class="popular-cover" style="background: linear-gradient(135deg, ${song.color} 0%, ${this.shadeColor(song.color, -20)} 100%);"></div>
                <div class="popular-info">
                    <div class="popular-title">${song.title}</div>
                    <div class="popular-artist">${song.artist}</div>
                </div>
                <button class="popular-play-btn" title="Play ${song.title}">▶</button>
            `;
            card.addEventListener('click', () => {
                const songIndex = this.allSongs.findIndex(item => item.id === song.id);
                if (songIndex >= 0) {
                    this.currentPlaylist = 'all-songs';
                    this.playlist = this.allSongs;
                    this.renderPlaylists();
                    this.renderPlaylist();
                    this.loadSong(songIndex);
                    this.audio.play();
                }
            });
            this.popularList.appendChild(card);
        });
    }

    updatePlaylistUI() {
        const items = this.playlistEl.querySelectorAll('.playlist-item');
        items.forEach((item, index) => {
            if (index === this.currentSongIndex) {
                item.classList.add('active');
                item.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
            } else {
                item.classList.remove('active');
            }
        });
    }
}

// Initialize player when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    new MusicPlayer();
});
