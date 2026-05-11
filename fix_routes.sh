#!/bin/bash
# Move the conflicting directory
mv "app/(dashboard)/startups/[slug]" "app/(dashboard)/startups/[id]"
rm -rf "app/(dashboard)/startups/[slug]" # Double check it's gone
echo "Renamed [slug] to [id] and cleaned up successfully."
