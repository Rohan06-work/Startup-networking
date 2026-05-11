#!/bin/bash
# Move dashboard sub-routes into a /dashboard prefix to avoid collisions with public routes
mkdir -p "app/(dashboard)/dashboard/jobs"
mkdir -p "app/(dashboard)/dashboard/startups"
mkdir -p "app/(dashboard)/dashboard/feed"
mkdir -p "app/(dashboard)/dashboard/founders"
mkdir -p "app/(dashboard)/dashboard/messages"
mkdir -p "app/(dashboard)/dashboard/notifications"
mkdir -p "app/(dashboard)/dashboard/settings"

mv app/\(dashboard\)/jobs/* "app/(dashboard)/dashboard/jobs/" 2>/dev/null
mv app/\(dashboard\)/startups/* "app/(dashboard)/dashboard/startups/" 2>/dev/null
mv app/\(dashboard\)/feed/* "app/(dashboard)/dashboard/feed/" 2>/dev/null
mv app/\(dashboard\)/founders/* "app/(dashboard)/dashboard/founders/" 2>/dev/null
mv app/\(dashboard\)/messages/* "app/(dashboard)/dashboard/messages/" 2>/dev/null
mv app/\(dashboard\)/notifications/* "app/(dashboard)/dashboard/notifications/" 2>/dev/null
mv app/\(dashboard\)/settings/* "app/(dashboard)/dashboard/settings/" 2>/dev/null

# Clean up old empty folders
rm -rf "app/(dashboard)/jobs"
rm -rf "app/(dashboard)/startups"
rm -rf "app/(dashboard)/feed"
rm -rf "app/(dashboard)/founders"
rm -rf "app/(dashboard)/messages"
rm -rf "app/(dashboard)/notifications"
rm -rf "app/(dashboard)/settings"

echo "Dashboard structure fixed."
