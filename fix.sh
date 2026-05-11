#!/bin/bash
mv "app/(dashboard)/startups/[slug]" "app/(dashboard)/startups/[id]"
rm -rf "app/(dashboard)/startups/[slug]"
echo "Success: Renamed [slug] to [id]"
