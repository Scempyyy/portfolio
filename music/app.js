(() => {
  const app = document.querySelector('#music-app');
  const images = {
    portrait: 'https://images.pexels.com/photos/5667013/pexels-photo-5667013.jpeg?auto=compress&cs=tinysrgb&w=600',
    woman: 'https://images.pexels.com/photos/8585208/pexels-photo-8585208.jpeg?auto=compress&cs=tinysrgb&w=600',
    city: 'https://images.pexels.com/photos/6199739/pexels-photo-6199739.jpeg?auto=compress&cs=tinysrgb&w=600',
    abstract: 'https://images.pexels.com/photos/20493158/pexels-photo-20493158.jpeg?auto=compress&cs=tinysrgb&w=600',
    concert: 'https://images.pexels.com/photos/17120474/pexels-photo-17120474.jpeg?auto=compress&cs=tinysrgb&w=1400'
  };
  const tracks = [
    { title: 'With You', artist: 'AP Dhillon', image: images.portrait, duration: '2:35' },
    { title: 'Husn', artist: 'Anuv Jain', image: images.woman, duration: '3:37' },
    { title: 'Softly', artist: 'Karan Aujla', image: images.city, duration: '2:35' },
    { title: 'Heeriye', artist: 'Jasleen Royal, Arijit Singh', image: images.abstract, duration: '3:14' },
    { title: 'One Love', artist: 'Shubh', image: images.portrait, duration: '2:39' }
  ];
  const mixes = [
    { title: 'Late Night Drive', subtitle: 'For the long way home.', image: images.city, tag: 'SCEMPYY MIX', color: 'pink' },
    { title: 'Punjabi Heat', subtitle: 'The sound of right now.', image: images.portrait, tag: 'SCEMPYY MIX', color: 'orange' },
    { title: 'After Hours', subtitle: 'Settle into your own rhythm.', image: images.abstract, tag: 'SCEMPYY MIX', color: 'blue' },
    { title: 'Dil Se', subtitle: 'Songs that feel like home.', image: images.woman, tag: 'SCEMPYY MIX', color: 'rose' },
    { title: 'Indie State of Mind', subtitle: 'A little off the beaten path.', image: images.concert, tag: 'SCEMPYY MIX', color: 'violet' }
  ];
  const stations = [
    { title: 'Punjabi Radio', image: images.portrait },
    { title: 'DHH Radio', image: images.city },
    { title: 'Lo-Fi Radio', image: images.abstract },
    { title: 'Acoustic & Melodic Radio', image: images.woman },
    { title: 'Maa & Emotional Radio', image: images.concert }
  ];
  const state = {
    route: location.hash.slice(2) || 'home', current: tracks[0], queue: tracks.slice(1),
    liked: new Set(), search: '', overlay: '', toastTimer: 0, partyStep: 0,
    selected: new Set(), mix: mixes[0], filter: 'All', playing: false, shuffle: false, repeat: false
  };
  const esc = value => String(value).replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);
  const icon = (name, size = 20) => {
    const paths = {
      home: '<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
      search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
      library: '<path d="M4 5h16M4 10h16M4 15h10M4 20h10"/>',
      party: '<path d="m13 2-3 8h7l-6 12 2-9H6z"/>',
      play: '<path d="m8 5 12 7-12 7z" fill="currentColor" stroke="none"/>',
      pause: '<path d="M8 5h3v14H8zM15 5h3v14h-3z" fill="currentColor" stroke="none"/>',
      next: '<path d="m5 5 10 7-10 7zM19 5v14" fill="currentColor" stroke="currentColor"/>',
      previous: '<path d="m19 5-10 7 10 7zM5 5v14" fill="currentColor" stroke="currentColor"/>',
      heart: '<path d="M20.8 8.7c0 5.5-8.8 11-8.8 11S3.2 14.2 3.2 8.7a4.7 4.7 0 0 1 8-3.3l.8.8.8-.8a4.7 4.7 0 0 1 8 3.3z"/>',
      plus: '<path d="M12 5v14M5 12h14"/>',
      radio: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/><path d="m5.6 5.6 2.8 2.8m7.2 7.2 2.8 2.8"/>',
      arrow: '<path d="M5 12h14m-7-7 7 7-7 7"/>',
      close: '<path d="m6 6 12 12M18 6 6 18"/>',
      queue: '<path d="M4 6h16M4 12h16M4 18h10"/>',
      studio: '<path d="M4 21v-7m0-4V3m8 18v-9m0-4V3m8 18v-5m0-4V3M2 14h4m4-6h4m4 6h4"/>',
      shuffle: '<path d="m16 3 4 4-4 4M4 7h2c5 0 7 10 12 10h2m-4 0 4 4-4 4M4 17h2c1.7 0 3-1.5 4.2-3.4M14 9.5c1.1-1.4 2.2-2.5 4-2.5h2"/>',
      repeat: '<path d="m17 2 4 4-4 4M3 11V9a3 3 0 0 1 3-3h15M7 22l-4-4 4-4m14-3v2a3 3 0 0 1-3 3H3"/>',
      clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
      spark: '<path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 16l1 2.5 2 1-2 1-1 2.5-1-2.5-2-1 2-1z"/>'
    };
    return `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${paths[name] || ''}</svg>`;
  };
  const routeLink = (route, label, iconName, active = false) => `<a href="#/${route}" data-route="${route}" class="${active ? 'active' : ''}">${icon(iconName)}<span>${label}</span></a>`;
  const header = () => `<header class="mobile-topbar"><a href="#/home" class="brand"><span class="brand-mark"><span>✳</span></span><span>SCEMPYY<small>MUSIC</small></span></a><button class="mobile-search-button" data-route="search" aria-label="Search music">${icon('search')}</button><button class="top-avatar" data-overlay="Account" aria-label="Open account">S</button></header>`;
  const sidebar = () => `<aside class="sidebar"><a href="#/home" class="brand"><span class="brand-mark"><span>✳</span></span><span>SCEMPYY<small>MUSIC</small></span></a><div class="side-label">MENU</div><nav class="side-nav">${routeLink('home','Home','home',state.route==='home')}${routeLink('discover','Discover','spark',state.route==='discover')}${routeLink('search','Search','search',state.route==='search')}${routeLink('library','Library','library',state.route==='library')}</nav><div class="side-label library-label">YOUR LIBRARY <button data-toast="Playlist creation will be available when connected">${icon('plus',17)}</button></div><nav class="side-nav"><a href="#/library" data-route="library">${icon('heart')}<span>Liked Songs</span></a><a href="#/library" data-route="library">${icon('library')}<span>Playlists</span></a>${routeLink('radio','Radio Stations','radio',state.route==='radio')}</nav><div class="side-spacer"></div><button class="party-promo" data-route="party"><span class="party-icon">${icon('party',19)}</span><span><strong>Party Aux DJ</strong><small>Set the mood, your way</small></span>${icon('arrow',16)}</button><div class="side-bottom"><span class="avatar">S</span><span><strong>Music lover</strong><small>Demo experience</small></span><button class="icon-button" data-overlay="Account">···</button></div></aside>`;
  const topbar = () => `<header class="topbar"><div class="history-buttons"><button class="icon-button circle" data-back aria-label="Go back">‹</button><button class="icon-button circle" data-forward aria-label="Go forward">›</button></div><button class="top-search" data-route="search">${icon('search')}<span>What do you want to listen to?</span><kbd>⌘ K</kbd></button><div class="top-actions"><span class="demo-label"><span></span> DEMO EXPERIENCE</span><button class="icon-button" data-toast="You’re all caught up">◦</button><button class="top-avatar" data-overlay="Account">S</button></div></header>`;
  const chips = (labels, selected = state.filter) => `<div class="chips">${labels.map(label => `<button class="filter-chip ${label===selected?'is-selected':''}" data-filter="${esc(label)}">${esc(label)}</button>`).join('')}</div>`;
  const mixCards = (items = mixes) => `<div class="mix-grid">${items.map((mix,index) => `<button class="mix-card" data-mix="${mixes.indexOf(mix)}"><div class="cover cover-${mix.color}"><img src="${mix.image}" alt=""><div class="cover-shade"></div><span class="cover-brand">✳ SCEMPYY</span><span class="cover-title">${esc(mix.title)}</span><span class="cover-play">${icon('play',17)}</span></div><strong>${esc(mix.title)}</strong><small>${esc(mix.subtitle)}</small></button>`).join('')}</div>`;
  const trackRows = items => items.map((track,index) => `<div class="track-row"><span class="track-number">${String(index+1).padStart(2,'0')}</span><button class="track-main" data-play="${tracks.indexOf(track)}"><img src="${track.image}" alt=""><span><strong>${esc(track.title)}</strong><small>${esc(track.artist)}</small></span></button><span class="track-album">${index%2?'Single':'On repeat'}</span><button class="icon-button track-heart ${state.liked.has(track.title)?'is-liked':''}" data-like="${tracks.indexOf(track)}" aria-label="Like ${esc(track.title)}">${icon('heart',18)}</button><span class="track-time">${track.duration}</span><button class="icon-button" data-add="${tracks.indexOf(track)}" aria-label="Add ${esc(track.title)} to queue">${icon('plus',18)}</button></div>`).join('');
  const sectionHeading = (kicker,title,action='discover') => `<div class="section-heading"><div><div class="section-kicker">${kicker}</div><h2>${title}</h2></div><button class="see-all" data-route="${action}">Explore all ${icon('arrow',16)}</button></div>`;
  const homePage = () => `<div class="welcome-row"><div><div class="eyebrow"><span class="status-dot"></span> YOUR MUSIC, YOUR SPACE</div><h1>Good to see you <span class="wave">✳</span></h1><p>Pick up where you left off, or find something new.</p></div><span class="date-label">MADE FOR YOUR MOMENT</span></div>${chips(['All','Music','Radio','Your library'],'All')}<section class="hero"><img src="${images.concert}" alt="Crowd enjoying live music"><div class="hero-overlay"></div><div class="hero-content"><div class="hero-kicker">${icon('spark',15)} THE SOUND OF YOUR DAY</div><h2>Find your<br><em>frequency.</em></h2><p>A little something for every version of you.<br>Discover your next favorite sound.</p><div class="hero-actions"><button class="primary-button" data-play="0">${icon('play',15)} Start listening</button><button class="hero-text-button" data-route="discover">Explore music ${icon('arrow',16)}</button></div></div><div class="frequency-signature" aria-hidden="true">${[12,20,31,17,26,38,22,13,29,18,34,11,24,15,30,19,10,26,14,22,34,16,27,12].map(height=>`<i style="height:${height}px"></i>`).join('')}<span>SC / 001</span></div><span class="hero-side-label">CURATED FOR YOU / 001</span></section><section class="section-block">${sectionHeading('A LITTLE SOMETHING FOR YOU','Made for your vibe ✳')}${mixCards()}</section><div class="lower-grid"><section class="section-block"><div class="section-heading"><div><div class="section-kicker">BACK IN ROTATION</div><h2>Jump back in</h2></div><button class="see-all" data-route="library">See all ${icon('arrow',16)}</button></div><div class="recent-grid">${tracks.slice(0,4).map((track,index)=>`<button class="recent-item" data-play="${index}"><img src="${track.image}" alt=""><span><strong>${esc(track.title)}</strong><small>${esc(track.artist)}</small></span>${icon('play',15)}</button>`).join('')}</div></section><section class="section-block radio-preview"><div class="section-heading"><div><div class="section-kicker">TUNE IN, ZONE OUT</div><h2>On the radio</h2></div><button class="see-all" data-route="radio">See all ${icon('arrow',16)}</button></div><button class="radio-feature" data-route="radio"><div class="radio-art">${icon('radio',26)}</div><span><strong>Radio for every mood</strong><small>Find your station and let it play.</small></span>${icon('arrow',18)}</button></section></div>`;
  const title = (kicker,heading,description) => `<div class="page-title view-title"><div class="eyebrow"><span class="status-dot"></span>${kicker}</div><h1>${heading}</h1><p>${description}</p></div>`;
  const searchPage = () => `${title('FIND YOUR SOUND','Search','Songs, artists, playlists and more.')}<label class="search-field">${icon('search',22)}<input type="search" id="search-input" value="${esc(state.search)}" placeholder="What do you want to listen to?"><button class="icon-button" data-clear-search aria-label="Clear search">${state.search?icon('close',18):''}</button></label><div class="search-results">${searchResults()}</div>`;
  const searchResults = () => state.search ? `<section class="section-block"><div class="section-heading"><h2>Results for “${esc(state.search)}”</h2></div>${trackRows(tracks.filter(track=>`${track.title} ${track.artist}`.toLowerCase().includes(state.search.toLowerCase()))) || `<div class="empty-state">${icon('search',28)}<h3>No results found</h3><p>Try another song or artist from the demo catalog.</p></div>`}</section>` : `<section class="section-block"><div class="section-heading"><h2>Trending searches</h2></div>${chips(['AP Dhillon','Anuv Jain','Punjabi','Late Night Drive'],'')}</section><section class="section-block"><div class="section-heading"><h2>Browse your moods</h2></div>${mixCards()}</section>`;
  const discoverPage = () => `${title('SOMETHING NEW AWAITS','Discover your sound','A world of music, picked for every mood.')}${chips(['All','For you','Trending','New releases','Moods'])}<section class="section-block">${sectionHeading('MADE FOR YOU','Find your next favorite')}${mixCards()}</section><section class="section-block">${sectionHeading('WHAT’S MOVING','Popular right now','discover')}${trackRows(tracks)}</section>`;
  const libraryPage = () => `${title('YOUR COLLECTION','Your library','All your favorites, in one place.')}${chips(['All','Playlists','Liked songs','Recently played','Albums'])}<div class="library-actions"><button class="primary-button" data-toast="Playlist creation will be available when connected">${icon('plus',17)} Create playlist</button><button class="secondary-button" data-overlay="Queue">${icon('queue',17)} Your queue</button></div>${state.filter==='Liked songs'?`<section class="section-block"><h2>Liked songs</h2>${state.liked.size?trackRows(tracks.filter(t=>state.liked.has(t.title))):`<div class="empty-state">${icon('heart',30)}<h3>Save the songs you love</h3><p>Tap the heart on a track to see it here during this demo.</p></div>`}</section>`:`<section class="section-block">${sectionHeading('YOUR COLLECTION','Your playlists','library')}${mixCards(mixes.slice(0,3))}</section><section class="section-block">${sectionHeading('BACK IN ROTATION','Recently played','library')}${trackRows(tracks.slice(0,3))}</section>`}`;
  const radioPage = () => `${title('ALWAYS ON, ALWAYS YOURS','Find your station','A soundtrack for wherever the day takes you.')}<div class="station-grid">${stations.map((station,index)=>`<button class="station station-${index}" data-station="${index}">${icon('radio',25)}<span>SCEMPYY RADIO / 0${index+1}</span><strong>${esc(station.title)}</strong><small>Press play and stay awhile ${icon('arrow',15)}</small></button>`).join('')}</div>`;
  const playlistPage = () => `<button class="back-link" data-route="${state.mix.tag==='RADIO'?'radio':'discover'}">‹ &nbsp; Back</button><div class="playlist-hero"><div class="cover playlist-cover cover-${state.mix.color}"><img src="${state.mix.image}" alt=""><div class="cover-shade"></div><span class="cover-brand">✳ SCEMPYY</span><span class="cover-title">${esc(state.mix.title)}</span></div><div><div class="section-kicker">${state.mix.tag} · CURATED FOR YOU</div><h1>${esc(state.mix.title)}</h1><p>${esc(state.mix.subtitle)} A selection made for your moment.</p><small>SCEMPYY MUSIC · ${tracks.length} songs · Demo playlist</small><div class="playlist-actions"><button class="primary-button" data-play="0">${icon('play',16)} Play all</button><button class="secondary-button" data-shuffle>${icon('shuffle',18)} Shuffle</button><button class="icon-button circle" data-toast="Saving playlists will be available when connected" aria-label="Save playlist">${icon('heart',20)}</button></div></div></div><section class="section-block"><div class="track-header"><span># &nbsp; TITLE</span><span>ALBUM</span>${icon('clock',15)}</div>${trackRows(tracks)}</section>`;
  const partyPage = () => `<div class="party-screen"><div class="party-heading"><div><div class="eyebrow"><span class="status-dot"></span> SCEMPYY PARTY AUX</div><h1>${state.partyStep<3?'Your party. Your rules.':'You’re on the decks.'}</h1><p>${state.partyStep<3?'A little setup, a lot of good music.':'Set the mood and keep the energy going.'}</p></div><span class="party-live"><span></span> PARTY MODE</span></div>${state.partyStep<3?`<div class="party-setup"><div class="stepper">${['Choose vibes','Select artists','Build your set'].map((step,index)=>`<div class="${index===state.partyStep?'current':index<state.partyStep?'done':''}"><span>${index<state.partyStep?'✓':`0${index+1}`}</span>${step}</div>`).join('')}</div><div class="setup-body"><div class="section-kicker">STEP 0${state.partyStep+1} / 03</div><h2>${['What’s the vibe?','Pick your artists','Make it your set'][state.partyStep]}</h2><p>${['Choose the energy you want to bring.','Choose a few sounds you love.','Your party is almost ready.'][state.partyStep]}</p><div class="vibe-grid">${(state.partyStep===0?['Good vibes','All-out energy','Late night','Desi party','Chill & easy','Anything goes']:state.partyStep===1?['AP Dhillon','Karan Aujla','Anuv Jain','Shubh','Jasleen Royal','Surprise me']:['Mix the favorites','Discover something new','A little of both']).map((item,index)=>`<button class="${state.selected.has(item)?'chosen':''}" data-choice="${esc(item)}"><span>${['✳','↗','◒','✦','◌','〰'][index]}</span>${esc(item)}${state.selected.has(item)?' ✓':''}</button>`).join('')}</div><div class="setup-actions">${state.partyStep>0?'<button class="secondary-button" data-party-back>Back</button>':''}<button class="primary-button" data-party-next>${state.partyStep===2?'Enter DJ mode':'Continue'} ${icon('arrow',17)}</button></div></div></div>`:`<div class="dj-console mobile-dj"><div class="deck-grid">${[state.current,state.queue[0]||tracks[1],tracks[2],tracks[3]].map((track,index)=>`<div class="deck"><div class="section-kicker">DECK ${String.fromCharCode(65+index)} · ${index===0?'NOW PLAYING':'UP NEXT'}</div><img src="${track.image}" alt=""><strong>${esc(track.title)}</strong><small>${esc(track.artist)}</small><button class="deck-play" data-play="${tracks.indexOf(track)}">${icon('play',18)}</button></div>`).join('')}</div><label class="fader"><span>DECK A</span><input type="range" aria-label="Crossfader"><span>DECK B</span></label><div class="dj-buttons"><button data-play-toggle>${state.playing?'Pause':'Play'} demo</button><button data-next>Skip track</button><button data-overlay="Studio Tools">Effects &amp; EQ</button><button data-overlay="Queue">Queue</button><button data-toast="Soundboard is a visual preview">Soundboard</button></div></div>`}</div>`;
  const nav = () => `<nav class="mobile-nav">${routeLink('home','Home','home',state.route==='home')}${routeLink('search','Search','search',state.route==='search')}${routeLink('library','Library','library',state.route==='library')}${routeLink('party','Party','party',state.route==='party')}</nav>`;
  const player = () => `<div class="player"><button class="player-track" data-overlay="Now Playing"><img src="${state.current.image}" alt=""><span><strong>${esc(state.current.title)}</strong><small>${esc(state.current.artist)}</small></span></button><button class="icon-button player-like ${state.liked.has(state.current.title)?'is-liked':''}" data-like-current aria-label="Like current song">${icon('heart',19)}</button><div class="player-center"><div class="player-controls"><button class="icon-button ${state.shuffle?'is-liked':''}" data-shuffle aria-label="Shuffle">${icon('shuffle',18)}</button><button class="icon-button" data-previous aria-label="Previous track">${icon('previous',19)}</button><button class="play-button" data-play-toggle aria-label="Play or pause">${icon(state.playing?'pause':'play',18)}</button><button class="icon-button" data-next aria-label="Next track">${icon('next',19)}</button><button class="icon-button ${state.repeat?'is-liked':''}" data-repeat aria-label="Repeat">${icon('repeat',18)}</button></div><div class="progress"><span>0:00</span><input type="range" min="0" max="100" value="0" aria-label="Track progress"><span>${state.current.duration}</span></div></div><div class="player-extra"><button class="icon-button" data-overlay="Lyrics" aria-label="Lyrics">♫</button><button class="icon-button" data-overlay="Studio Tools" aria-label="Studio tools">${icon('studio',19)}</button><button class="icon-button" data-overlay="Queue" aria-label="Queue">${icon('queue',19)}</button><span>◖</span><input type="range" value="70" aria-label="Volume"></div><button class="mobile-play" data-play-toggle aria-label="Play or pause">${icon(state.playing?'pause':'play',21)}</button></div>`;
  const page = () => {
    if (state.route==='search') return searchPage();
    if (state.route==='discover') return discoverPage();
    if (state.route==='library') return libraryPage();
    if (state.route==='radio') return radioPage();
    if (state.route==='playlist') return playlistPage();
    if (state.route==='party') return partyPage();
    return homePage();
  };
  const render = () => {
    app.innerHTML = `${header()}${sidebar()}<div class="main-area">${topbar()}<main class="content">${page()}<footer class="content-footer"><span>MADE FOR THE WAY YOU LISTEN.</span><span>SCEMPYY MUSIC © 2025</span></footer></main></div>${player()}${nav()}<div class="toast" hidden></div>${state.overlay?overlay():''}`;
  };
  const overlay = () => {
    const close = `<button class="icon-button circle" data-close-overlay aria-label="Close">${icon('close',20)}</button>`;
    if(state.overlay==='Now Playing') return `<div class="modal-backdrop" data-backdrop><section class="sheet now-playing" role="dialog" aria-modal="true" aria-label="Now Playing"><div class="sheet-head"><div><div class="section-kicker">SCEMPYY MUSIC</div></div>${close}</div><img class="now-art" src="${state.current.image}" alt=""><div class="now-title"><div><h2>${esc(state.current.title)}</h2><p>${esc(state.current.artist)}</p></div><button class="icon-button ${state.liked.has(state.current.title)?'is-liked':''}" data-like-current aria-label="Like track">${icon('heart',25)}</button></div><div class="progress now-progress"><span>0:00</span><input type="range" min="0" max="100" value="0" aria-label="Track progress"><span>${state.current.duration}</span></div><div class="now-waveform" aria-hidden="true">${Array.from({length:56},(_,i)=>`<i style="height:${8+((i*17+i*i*7)%37)}%"></i>`).join('')}</div><div class="now-controls"><button class="icon-button" data-shuffle aria-label="Shuffle">${icon('shuffle')}</button><button class="icon-button" data-previous aria-label="Previous">${icon('previous')}</button><button class="play-button" data-play-toggle aria-label="Play or pause">${icon(state.playing?'pause':'play',24)}</button><button class="icon-button" data-next aria-label="Next">${icon('next')}</button><button class="icon-button" data-repeat aria-label="Repeat">${icon('repeat')}</button></div><div class="sheet-links"><button data-overlay="Lyrics">♫<span>Lyrics</span></button><button data-overlay="Queue">${icon('queue')}<span>Queue</span></button><button data-overlay="Studio Tools">${icon('studio')}<span>Studio</span></button></div><p class="quick-note">Demo player · connect your music service to enable audio</p></section></div>`;
    if(state.overlay==='Queue') return `<div class="modal-backdrop" data-backdrop><section class="sheet" role="dialog" aria-modal="true" aria-label="Queue"><div class="sheet-head"><div><div class="section-kicker">SCEMPYY MUSIC</div><h2>Queue</h2></div>${close}</div><div class="sheet-subheading"><span>NOW PLAYING</span></div>${trackRows([state.current])}<div class="sheet-subheading"><span>UP NEXT · ${state.queue.length}</span><button data-clear-queue>Clear queue</button></div>${state.queue.length?state.queue.map((track,index)=>`<div class="queue-item"><img src="${track.image}" alt=""><span><strong>${esc(track.title)}</strong><small>${esc(track.artist)}</small></span><button class="icon-button" data-remove-queue="${index}" aria-label="Remove track">${icon('close',18)}</button></div>`).join(''):'<div class="empty-state"><p>Your queue is clear. Add a track to keep the music going.</p></div>'}<button class="secondary-button full-button" data-overlay="Search">${icon('plus',17)} Add tracks</button></section></div>`;
    if(state.overlay==='Studio Tools') return `<div class="modal-backdrop" data-backdrop><section class="sheet" role="dialog" aria-modal="true" aria-label="Studio Tools"><div class="sheet-head"><div><div class="section-kicker">SCEMPYY MUSIC</div><h2>Studio Tools</h2></div>${close}</div><p class="sheet-description">Fine-tune your listening experience. Controls are a visual preview.</p><div class="studio-tabs">${['Audio Effects','Spatial Audio','Playback Intelligence','Visual Experience','Advanced DJ'].map((tab,index)=>`<button class="${index===0?'selected':''}" data-studio-tab="${index}">${tab}</button>`).join('')}</div><div class="studio-list">${['Equalizer','EQ presets','Bass boost','Echo / Reverb','Crossfade','Playback speed'].map(item=>`<button data-toast="${item} is a visual preview"><span><strong>${item}</strong><small>Customize your sound</small></span>${icon('arrow',18)}</button>`).join('')}</div></section></div>`;
    if(state.overlay==='Lyrics') return `<div class="modal-backdrop" data-backdrop><section class="sheet" role="dialog" aria-modal="true" aria-label="Lyrics"><div class="sheet-head"><div><div class="section-kicker">SCEMPYY MUSIC</div><h2>Lyrics</h2></div>${close}</div><div class="lyrics-empty">♫<h3>Every word, right here.</h3><p>Synced lyrics will appear when your music service is connected.</p><button class="secondary-button" data-overlay="Now Playing">Back to player</button></div></section></div>`;
    return `<div class="modal-backdrop" data-backdrop><section class="sheet" role="dialog" aria-modal="true" aria-label="Account"><div class="sheet-head"><div><div class="section-kicker">SCEMPYY MUSIC</div><h2>Your account</h2></div>${close}</div><div class="account-profile"><span class="avatar large">S</span><div><strong>Music lover</strong><small>Demo experience</small></div></div>${['Profile','Cloud playlists','Listening statistics','Your yearly recap','Import playlist'].map(item=>`<button class="account-link" data-toast="${item} will be available when connected">${item}${icon('arrow',18)}</button>`).join('')}<p class="quick-note">Account actions are a visual demo in this export.</p></section></div>`;
  };
  const toast = message => {
    const node = app.querySelector('.toast');
    if(!node) return;
    node.textContent = message;
    node.hidden = false;
    clearTimeout(state.toastTimer);
    state.toastTimer = setTimeout(()=>{node.hidden=true;},2600);
  };
  const openRoute = route => { state.route=route; location.hash=`/${route}`; render(); window.scrollTo(0,0); };
  const playTrack = index => {
    const track=tracks[index];
    if(!track) return;
    state.current=track; state.playing=true; render(); toast('Demo player · audio is not connected');
  };
  const advance = direction => {
    const index=tracks.indexOf(state.current);
    const next=state.queue.length?state.queue.shift():tracks[(index+direction+tracks.length)%tracks.length];
    state.current=next;
    render();
  };
  app.addEventListener('click', event => {
    const target=event.target.closest('button,a');
    if(!target) return;
    if(target.matches('[data-route]')) { event.preventDefault(); openRoute(target.dataset.route); return; }
    if(target.hasAttribute('data-overlay')) { state.overlay=target.dataset.overlay; render(); return; }
    if(target.hasAttribute('data-close-overlay')||target.hasAttribute('data-backdrop')&&event.target===target) { state.overlay=''; render(); return; }
    if(target.dataset.play!==undefined) { playTrack(Number(target.dataset.play)); return; }
    if(target.dataset.mix!==undefined) { state.mix=mixes[Number(target.dataset.mix)]; openRoute('playlist'); return; }
    if(target.dataset.station!==undefined) { const station=stations[Number(target.dataset.station)]; state.mix={title:station.title,subtitle:'A station for every side of you.',image:station.image,tag:'RADIO',color:'violet'}; openRoute('playlist'); return; }
    if(target.dataset.like!==undefined) { const track=tracks[Number(target.dataset.like)]; state.liked.has(track.title)?state.liked.delete(track.title):state.liked.add(track.title); render(); return; }
    if(target.hasAttribute('data-like-current')) { state.liked.has(state.current.title)?state.liked.delete(state.current.title):state.liked.add(state.current.title); render(); return; }
    if(target.dataset.add!==undefined) { state.queue.push(tracks[Number(target.dataset.add)]); toast('Added to your demo queue'); return; }
    if(target.dataset.removeQueue!==undefined) { state.queue.splice(Number(target.dataset.removeQueue),1); render(); return; }
    if(target.hasAttribute('data-clear-queue')) { state.queue=[]; render(); return; }
    if(target.hasAttribute('data-next')) { advance(1); return; }
    if(target.hasAttribute('data-previous')) { advance(-1); return; }
    if(target.hasAttribute('data-play-toggle')) { state.playing=!state.playing; render(); return; }
    if(target.hasAttribute('data-shuffle')) { state.shuffle=!state.shuffle; render(); toast(`Shuffle ${state.shuffle?'on':'off'}`); return; }
    if(target.hasAttribute('data-repeat')) { state.repeat=!state.repeat; render(); return; }
    if(target.hasAttribute('data-party-next')) { state.partyStep++; state.selected.clear(); render(); return; }
    if(target.hasAttribute('data-party-back')) { state.partyStep=Math.max(0,state.partyStep-1); render(); return; }
    if(target.dataset.choice) { state.selected.has(target.dataset.choice)?state.selected.delete(target.dataset.choice):state.selected.add(target.dataset.choice); render(); return; }
    if(target.dataset.filter) { state.filter=target.dataset.filter; if(state.route==='home'){const destinations={'Music':'discover','Radio':'radio','Your library':'library'};if(destinations[state.filter]){openRoute(destinations[state.filter]);return;}} if(state.route==='search' && ['AP Dhillon','Anuv Jain','Punjabi','Late Night Drive'].includes(state.filter)){state.search=state.filter;render();return;} render(); return; }
    if(target.hasAttribute('data-clear-search')) { state.search=''; render(); return; }
    if(target.dataset.toast) { toast(target.dataset.toast); return; }
    if(target.dataset.studioTab) { app.querySelectorAll('[data-studio-tab]').forEach(tab=>tab.classList.remove('selected')); target.classList.add('selected'); const groups=[['Equalizer','EQ presets','Bass boost','Echo / Reverb','Crossfade','Playback speed'],['8D audio','Left / right speakers','Split audio'],['Auto-Vibe','AI DJ','Taste Mix','Playlist Shuffle','Sleep Timer','A-B Loop'],['Visualizer','VFX modes','Zen Mode'],['DJ fader','Cue points','Soundboard','Audio effects']]; app.querySelector('.studio-list').innerHTML=groups[Number(target.dataset.studioTab)].map(item=>`<button data-toast="${item} is a visual preview"><span><strong>${item}</strong><small>Customize your sound</small></span>${icon('arrow',18)}</button>`).join(''); return; }
    if(target.hasAttribute('data-back')) { history.back(); return; }
    if(target.hasAttribute('data-forward')) { history.forward(); }
  });
  app.addEventListener('click', event => { if(event.target.matches('[data-backdrop]')) { state.overlay=''; render(); } });
  app.addEventListener('input', event => {
    if(event.target.id==='search-input') {
      const start=event.target.selectionStart;
      state.search=event.target.value;
      const results=app.querySelector('.search-results');
      results.innerHTML=searchResults();
      const input=app.querySelector('#search-input'); input.focus(); input.setSelectionRange(start,start);
    }
  });
  window.addEventListener('hashchange',()=>{state.route=location.hash.slice(2)||'home';render();});
  window.addEventListener('keydown',event=>{if(event.key==='Escape'&&state.overlay){state.overlay='';render();}if((event.metaKey||event.ctrlKey)&&event.key.toLowerCase()==='k'){event.preventDefault();openRoute('search');setTimeout(()=>app.querySelector('#search-input')?.focus(),0);}});
  render();
})();
