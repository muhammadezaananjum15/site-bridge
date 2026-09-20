import React, { useState, useRef, useEffect } from 'react';
import { Globe, ChevronDown, Check, Search } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export default function LanguageSelector({ variant = 'navbar', showLabel = true }) {
  const { currentLanguage, setLanguage, languageMeta, supportedLanguages, isRTL } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const dropdownRef = useRef(null);

  // Close when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen]);

  // Close on Escape key
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  const filteredLanguages = supportedLanguages.filter((lang) => {
    const q = searchQuery.toLowerCase();
    return (
      lang.name.toLowerCase().includes(q) ||
      lang.nativeName.toLowerCase().includes(q) ||
      lang.code.toLowerCase().includes(q)
    );
  });

  const handleSelect = (code) => {
    setLanguage(code);
    setIsOpen(false);
    setSearchQuery('');
  };

  const isDrawer = variant === 'drawer';

  return (
    <div
      ref={dropdownRef}
      className={`language-selector-wrapper ${variant}`}
      style={{ position: 'relative', display: 'inline-block' }}
    >
      {/* Trigger Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="lang-trigger-btn"
        aria-label="Select Language"
        aria-expanded={isOpen}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '8px',
          padding: isDrawer ? '12px 16px' : '8px 14px',
          background: isDrawer ? '#1F1F1F' : 'rgba(0, 0, 0, 0.04)',
          border: isDrawer ? '1px solid #333' : '1px solid var(--border-light)',
          borderRadius: 'var(--radius-sm)',
          color: isDrawer ? '#FFFFFF' : '#0D0D0D',
          fontSize: '13px',
          fontWeight: 600,
          cursor: 'pointer',
          transition: 'all 0.2s ease',
          width: isDrawer ? '100%' : 'auto',
          justifyContent: isDrawer ? 'space-between' : 'center'
        }}
        data-cursor="pointer"
        data-cursor-text="LANG"
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Globe size={15} style={{ color: 'var(--amber-dark)' }} />
          {showLabel && (
            <span className="lang-label" style={{ fontWeight: 700 }}>
              {languageMeta.name} {languageMeta.name !== languageMeta.nativeName && `(${languageMeta.nativeName})`}
            </span>
          )}
        </div>
        <ChevronDown
          size={14}
          style={{
            transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
            transition: 'transform 0.2s ease',
            color: 'var(--text-muted)'
          }}
        />
      </button>

      {/* Clean Dropdown Menu */}
      {isOpen && (
        <div
          className="lang-dropdown-menu"
          style={{
            position: 'absolute',
            top: 'calc(100% + 6px)',
            [isRTL ? 'left' : 'right']: isDrawer ? 0 : 0,
            [isRTL ? 'right' : 'left']: isDrawer ? 0 : 'auto',
            width: isDrawer ? '100%' : '280px',
            maxWidth: '92vw',
            background: '#0D0D0D',
            border: '1px solid #27272A',
            borderRadius: 'var(--radius-md)',
            boxShadow: '0 20px 40px rgba(0, 0, 0, 0.5)',
            zIndex: 10000,
            overflow: 'hidden',
            animation: 'fadeInSlideDown 0.2s ease-out'
          }}
        >
          {/* Clean Search Bar */}
          <div style={{ padding: '12px', borderBottom: '1px solid #27272A' }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                background: '#18181B',
                border: '1px solid #333',
                borderRadius: 'var(--radius-sm)',
                padding: '8px 10px'
              }}
            >
              <Search size={14} style={{ color: '#71717A' }} />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search language..."
                autoFocus
                style={{
                  background: 'transparent',
                  border: 'none',
                  outline: 'none',
                  color: '#FFFFFF',
                  fontSize: '13px',
                  width: '100%',
                  fontFamily: 'inherit'
                }}
              />
            </div>
          </div>

          {/* Clean Direct Language List (No badges, no emojis, purely clean language names) */}
          <div
            style={{
              maxHeight: '280px',
              overflowY: 'auto',
              padding: '6px'
            }}
          >
            {filteredLanguages.length === 0 ? (
              <div style={{ padding: '16px', textAlign: 'center', color: '#71717A', fontSize: '13px' }}>
                No language found
              </div>
            ) : (
              filteredLanguages.map((lang) => {
                const isSelected = currentLanguage === lang.code;
                return (
                  <button
                    key={lang.code}
                    onClick={() => handleSelect(lang.code)}
                    style={{
                      width: '100%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '10px 14px',
                      background: isSelected ? 'var(--amber-primary)' : 'transparent',
                      border: 'none',
                      borderRadius: 'var(--radius-sm)',
                      color: isSelected ? '#000000' : '#FFFFFF',
                      textAlign: 'left',
                      cursor: 'pointer',
                      transition: 'all 0.15s ease',
                      marginBottom: '2px',
                      fontWeight: isSelected ? 700 : 500
                    }}
                    onMouseEnter={(e) => {
                      if (!isSelected) {
                        e.currentTarget.style.background = '#1E1E22';
                        e.currentTarget.style.color = 'var(--amber-primary)';
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (!isSelected) {
                        e.currentTarget.style.background = 'transparent';
                        e.currentTarget.style.color = '#FFFFFF';
                      }
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span style={{ fontSize: '13px' }}>
                        {lang.name}
                      </span>
                      {lang.name !== lang.nativeName && (
                        <span style={{ fontSize: '13px', opacity: isSelected ? 0.8 : 0.6 }}>
                          ({lang.nativeName})
                        </span>
                      )}
                    </div>

                    {isSelected && <Check size={16} style={{ color: '#000000', strokeWidth: 2.5 }} />}
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
