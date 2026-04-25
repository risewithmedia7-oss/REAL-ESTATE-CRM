/**
 * Notification Preferences Component
 * Allows users to configure which notifications they want to receive
 */

import React, { useState, useEffect } from 'react';
import { ChevronDown, Check } from 'lucide-react';

export interface NotificationPreference {
  id: string;
  type: 'booking' | 'deal' | 'contact' | 'task' | 'commission' | 'system';
  label: string;
  description: string;
  enabled: boolean;
  channels: {
    email: boolean;
    push: boolean;
    inApp: boolean;
  };
}

interface NotificationPreferencesProps {
  onSave?: (preferences: NotificationPreference[]) => void;
  isLoading?: boolean;
}

const DEFAULT_PREFERENCES: NotificationPreference[] = [
  {
    id: 'booking',
    type: 'booking',
    label: 'Bookings',
    description: 'New bookings, cancellations, and updates',
    enabled: true,
    channels: { email: true, push: true, inApp: true },
  },
  {
    id: 'deal',
    type: 'deal',
    label: 'Deals',
    description: 'Deal updates and milestones',
    enabled: true,
    channels: { email: true, push: false, inApp: true },
  },
  {
    id: 'contact',
    type: 'contact',
    label: 'Contacts',
    description: 'New contact inquiries and follow-ups',
    enabled: true,
    channels: { email: false, push: true, inApp: true },
  },
  {
    id: 'task',
    type: 'task',
    label: 'Tasks',
    description: 'Task assignments and reminders',
    enabled: true,
    channels: { email: false, push: true, inApp: true },
  },
  {
    id: 'commission',
    type: 'commission',
    label: 'Commissions',
    description: 'Commission updates and payouts',
    enabled: true,
    channels: { email: true, push: false, inApp: true },
  },
  {
    id: 'system',
    type: 'system',
    label: 'System',
    description: 'System alerts and maintenance notices',
    enabled: true,
    channels: { email: true, push: true, inApp: true },
  },
];

export const NotificationPreferences: React.FC<NotificationPreferencesProps> = ({
  onSave,
  isLoading = false,
}) => {
  const [preferences, setPreferences] = useState<NotificationPreference[]>(DEFAULT_PREFERENCES);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  // Load from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem('notificationPreferences');
    if (saved) {
      try {
        setPreferences(JSON.parse(saved));
      } catch (error) {
        console.error('Failed to load preferences:', error);
      }
    }
  }, []);

  const handleTogglePreference = (id: string) => {
    setPreferences((prev) =>
      prev.map((p) => (p.id === id ? { ...p, enabled: !p.enabled } : p))
    );
  };

  const handleToggleChannel = (id: string, channel: 'email' | 'push' | 'inApp') => {
    setPreferences((prev) =>
      prev.map((p) =>
        p.id === id ? { ...p, channels: { ...p.channels, [channel]: !p.channels[channel] } } : p
      )
    );
  };

  const handleSave = () => {
    localStorage.setItem('notificationPreferences', JSON.stringify(preferences));
    setSaved(true);
    if (onSave) {
      onSave(preferences);
    }
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="w-full max-w-2xl mx-auto p-6">
      <div className="mb-8">
        <h2 className="font-serif text-3xl font-normal text-[#2a1f1a] mb-2">
          Notification <span className="italic text-[#8b2e1a]">Preferences</span>
        </h2>
        <p className="font-sans text-[9px] uppercase tracking-[0.3em] text-[#2a1f1a]/50">
          Customize how and when you receive notifications
        </p>
      </div>

      <div className="space-y-3">
        {preferences.map((pref) => (
          <div
            key={pref.id}
            className="border border-[#2a1f1a]/10 bg-[#faf7f2] overflow-hidden"
          >
            {/* Header */}
            <button
              onClick={() => setExpanded(expanded === pref.id ? null : pref.id)}
              className="w-full px-6 py-4 flex items-center justify-between hover:bg-[#8b2e1a]/5 transition-colors duration-300"
            >
              <div className="flex items-center gap-4 flex-1">
                <div className="flex-1 text-left">
                  <h3 className="font-serif text-lg font-normal text-[#2a1f1a]">
                    {pref.label}
                  </h3>
                  <p className="font-sans text-[8px] text-[#2a1f1a]/50 uppercase tracking-[0.2em] mt-1">
                    {pref.description}
                  </p>
                </div>
              </div>

              {/* Toggle */}
              <div className="flex items-center gap-4">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleTogglePreference(pref.id);
                  }}
                  className={`relative inline-flex h-8 w-14 items-center rounded-full transition-colors ${
                    pref.enabled ? 'bg-[#8b2e1a]' : 'bg-[#2a1f1a]/20'
                  }`}
                  role="switch"
                  aria-checked={pref.enabled}
                  aria-label={`Toggle ${pref.label} notifications`}
                >
                  <span
                    className={`inline-block h-6 w-6 transform rounded-full bg-white transition-transform ${
                      pref.enabled ? 'translate-x-7' : 'translate-x-1'
                    }`}
                  />
                </button>

                <ChevronDown
                  size={20}
                  className={`text-[#2a1f1a]/50 transition-transform duration-300 ${
                    expanded === pref.id ? 'rotate-180' : ''
                  }`}
                  strokeWidth={1.5}
                />
              </div>
            </button>

            {/* Expanded Channels */}
            {expanded === pref.id && (
              <div className="px-6 py-4 bg-[#f5f0e8] border-t border-[#2a1f1a]/10 space-y-3">
                <div className="grid grid-cols-3 gap-4">
                  {(['email', 'push', 'inApp'] as const).map((channel) => (
                    <label
                      key={channel}
                      className="flex items-center gap-3 cursor-pointer group"
                    >
                      <div
                        className={`w-5 h-5 border border-[#2a1f1a]/30 flex items-center justify-center transition-all ${
                          pref.channels[channel]
                            ? 'bg-[#8b2e1a] border-[#8b2e1a]'
                            : 'bg-white group-hover:border-[#8b2e1a]/50'
                        }`}
                      >
                        {pref.channels[channel] && (
                          <Check size={14} className="text-white" strokeWidth={2} />
                        )}
                      </div>
                      <span className="font-sans text-sm text-[#2a1f1a] capitalize">
                        {channel === 'inApp' ? 'In-App' : channel.charAt(0).toUpperCase() + channel.slice(1)}
                      </span>
                      <input
                        type="checkbox"
                        checked={pref.channels[channel]}
                        onChange={() => handleToggleChannel(pref.id, channel)}
                        disabled={!pref.enabled}
                        className="hidden"
                      />
                    </label>
                  ))}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Save Button */}
      <div className="mt-8 flex items-center gap-4">
        <button
          onClick={handleSave}
          disabled={isLoading}
          className={`px-8 py-3 bg-[#8b2e1a] text-white font-sans text-sm uppercase tracking-[0.2em] transition-all duration-300 ${
            isLoading ? 'opacity-50 cursor-not-allowed' : 'hover:bg-[#6b2415]'
          }`}
        >
          {isLoading ? 'Saving...' : 'Save Preferences'}
        </button>

        {saved && (
          <div className="flex items-center gap-2 text-green-600 font-sans text-sm">
            <Check size={16} strokeWidth={2} />
            Preferences saved
          </div>
        )}
      </div>

      {/* Info */}
      <div className="mt-6 p-4 bg-[#8b2e1a]/5 border border-[#8b2e1a]/20">
        <p className="font-sans text-[8px] uppercase tracking-[0.2em] text-[#2a1f1a]/60">
          💡 Tip: Disable a notification type to stop receiving all related alerts. Use channels to fine-tune delivery methods.
        </p>
      </div>
    </div>
  );
};

export default NotificationPreferences;
