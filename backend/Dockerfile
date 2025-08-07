FROM node:18-alpine

WORKDIR /app

COPY package*.json ./

RUN npm install

COPY . .

# Expose backend port
EXPOSE 3001

# Install nodemon globally (or make sure it's in devDependencies)
RUN npm install -g nodemon

CMD ["nodemon", "src/main.js"]
