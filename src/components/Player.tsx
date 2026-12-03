import React, { useEffect } from 'react';
import { playerService } from '../services/youtubePlayer';
import NowPlaying from './NowPlaying';
import Controls from './Controls';
import Playlist from './Playlist';
import Sidebar from './Sidebar';
import { usePlayer } from '../hooks/usePlayer';
import { useSavedPlaylists } from '../hooks/useSavedPlaylists';

import { Menu, X } from 'lucide-react';

const Player: React.FC = () => {
  const { currentPlaylistId, loadPlaylist } = usePlayer();
  const { playlists, addPlaylist, removePlaylist } = useSavedPlaylists();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = React.useState(false);

  useEffect(() => {
    // Initialize the YouTube player with the first playlist if available
    playerService.initialize('youtube-player');
    
    // If we have saved playlists and none is playing yet, load the first one.
    // Wait, the player initializes with the default config ID.
    // We can explicitly load the first saved playlist if the current one isn't in the list
    if (playlists.length > 0 && !playlists.some(p => p.id === currentPlaylistId)) {
       loadPlaylist(playlists[0].id);
    }
  }, []); // Run once on mount

  return (
    <div className="flex h-full w-full overflow-hidden text-primary font-sans relative">
      {/* Hidden YouTube Player Iframe */}
      <div id="youtube-player" className="pointer-events-none absolute -left-[9999px] w-[1px] h-[1px] opacity-0"></div>
      
      {/* Mobile Top Bar */}
      <div className="md:hidden fixed top-0 left-0 right-0 h-16 flex items-center px-6 z-[60] pointer-events-none">
        <button 
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          className="p-2 -ml-2 text-primary hover:text-highlight transition-colors pointer-events-auto bg-background/80 rounded-full backdrop-blur-md shadow-lg"
          aria-label="Toggle Stations"
        >
          {isMobileMenuOpen ? <X size={24} strokeWidth={1.5} /> : <Menu size={24} strokeWidth={1.5} />}
        </button>
      </div>

      <div className="flex-1 flex flex-col md:flex-row max-w-[1600px] mx-auto w-full p-6 md:p-12 lg:p-20 gap-8 md:gap-12 lg:gap-24 relative z-10 pt-20 md:pt-12 lg:pt-20 min-h-0">
        
        {/* Mobile Sidebar Overlay */}
        {isMobileMenuOpen && (
          <div 
            className="md:hidden fixed inset-0 bg-black/60 backdrop-blur-sm z-40"
            onClick={() => setIsMobileMenuOpen(false)}
          />
        )}

        {/* Column 1: Channels (Sidebar) */}
        <div className={`
          fixed md:relative top-0 left-0 h-full w-72 md:w-48 lg:w-56 
          bg-background/95 md:bg-transparent backdrop-blur-xl md:backdrop-blur-none
          pt-20 p-8 md:p-0 z-50 md:z-auto transition-transform duration-300 ease-out
          flex flex-col flex-shrink-0
          ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
        `}>
          <div className="md:hidden mb-8">
            <span className="text-[10px] tracking-[0.3em] font-medium text-secondary/60 uppercase">
              Stations
            </span>
          </div>

          <div className="flex-1 overflow-hidden">
            <Sidebar 
              playlists={playlists}
              currentPlaylistId={currentPlaylistId}
              onSelectPlaylist={(id) => {
                loadPlaylist(id);
                setIsMobileMenuOpen(false); // Close on mobile when selected
              }}
              onAddPlaylist={addPlaylist}
              onRemovePlaylist={(id) => {
                removePlaylist(id);
                if (id === currentPlaylistId) {
                  const fallback = playlists.find(p => p.id !== id);
                  if (fallback) loadPlaylist(fallback.id);
                }
              }}
            />
          </div>
        </div>

        {/* Column 2: Queue - Middle on mobile */}
        <div className="flex-1 flex flex-col min-w-0 min-h-0 pt-2 order-2 md:h-auto md:flex-1">
          <div className="text-[10px] tracking-[0.3em] font-medium text-secondary/60 uppercase mb-4 md:mb-8">
            Queue
          </div>
          <div className="flex-1 overflow-hidden flex flex-col min-h-0">
            <Playlist />
          </div>
        </div>
        
        {/* Column 3: Player - First on mobile */}
        <div className="w-full md:w-80 lg:w-96 flex flex-col justify-center flex-shrink-0 order-1 md:order-3 mb-4 md:mb-0 mt-4 md:mt-0">
          <NowPlaying />
          <div className="mt-4 md:mt-12 w-full">
            <Controls />
          </div>
        </div>

      </div>
    </div>
  );
};

export default Player;
