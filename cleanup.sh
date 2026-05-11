#!/bin/bash
# Delete the conflicting root pages
rm "app/page.tsx"
rm "app/(dashboard)/page.tsx"
echo "Deleted duplicate root pages successfully."
