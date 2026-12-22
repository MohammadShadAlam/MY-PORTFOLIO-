#!/bin/bash
cd /home/user/sandbox
pkill -f "[n]ode_modules/.bin/vite" || true
sleep 0.6
setsid nohup npx vite --port 5199 --strictPort > /tmp/lab/vite.log 2>&1 &
sleep 3.5
