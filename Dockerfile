FROM node:24-bullseye-slim

# Install tools to assist with debugging if we need to get into the app while it is deployed.
RUN apt-get update && apt-get install -y \
 curl \
 jq

# Add all files not in .dockerignore to a folder called `/app`
RUN mkdir -p /app
ADD . /app
WORKDIR /app

# Install dependencies
RUN npm install --omit=dev

# Expose the port the app runs on
EXPOSE 80

# Start the app
CMD [ "npm", "start"]