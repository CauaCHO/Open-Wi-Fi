-- User-scoped panel preferences and safe management links for the topology.
-- This migration does not change RouterOS configuration.
CREATE TABLE IF NOT EXISTS admin_ui_preferences (
  site_id TEXT NOT NULL,
  account_key TEXT NOT NULL,
  preferences_json TEXT NOT NULL DEFAULT '{}',
  updated_at INTEGER NOT NULL,
  PRIMARY KEY(site_id,account_key),
  FOREIGN KEY(site_id) REFERENCES sites(id) ON DELETE CASCADE
);

ALTER TABLE router_devices ADD COLUMN management_url TEXT;
ALTER TABLE smartnet_access_points ADD COLUMN management_url TEXT;

PRAGMA optimize;
