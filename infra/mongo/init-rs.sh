#!/bin/sh
set -eu

echo "Waiting for mongo:27017 to accept connections..."
until mongosh --host mongo:27017 --quiet --eval "db.adminCommand('ping').ok" >/dev/null 2>&1; do
  sleep 2
done

if mongosh --host mongo:27017 --quiet --eval "rs.status().ok" >/dev/null 2>&1; then
  echo "Replica set rs0 is already initialized."
  exit 0
fi

echo "Initializing replica set rs0..."
mongosh --host mongo:27017 --quiet --eval 'rs.initiate({_id:"rs0",members:[{_id:0,host:"mongo:27017"}]})'

echo "Waiting for replica set primary election..."
until mongosh --host mongo:27017 --quiet --eval "rs.isMaster().ismaster" | grep -q "true"; do
  sleep 1
done

echo "Replica set rs0 initialized."
