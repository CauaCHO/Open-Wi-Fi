CREATE TABLE research_free_sessions (
 site_id TEXT NOT NULL,
 mac TEXT NOT NULL,
 router_id TEXT NOT NULL,
 device_id TEXT NOT NULL,
 grant_id TEXT NOT NULL UNIQUE,
 token_hash TEXT NOT NULL UNIQUE,
 terms_version TEXT NOT NULL,
 accepted_at INTEGER NOT NULL,
 expires_at INTEGER NOT NULL,
 PRIMARY KEY(site_id,mac),
 FOREIGN KEY(site_id) REFERENCES sites(id),
 FOREIGN KEY(router_id) REFERENCES router_devices(id),
 FOREIGN KEY(device_id) REFERENCES devices(id),
 FOREIGN KEY(grant_id) REFERENCES access_grants(id)
);
