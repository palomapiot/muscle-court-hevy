FROM node:24-slim
WORKDIR /app
COPY package.json ./
COPY server ./server
COPY public ./public
RUN mkdir /data && chown node /data
USER node
ENV DATA_DIR=/data PORT=4174 HOST=0.0.0.0
VOLUME /data
EXPOSE 4174
CMD ["node","server/app.mjs"]
