FROM node:24-bookworm-slim
WORKDIR /opt/library
COPY --chown=node:node desktop/room/ ./
RUN mkdir -p /data && chown node:node /data
USER node
ENV ROOM_BIND=0.0.0.0 PORT=4242 ROOM_DB=/data/shared-room.db ROOM_ORIGIN=http://127.0.0.1:4242
VOLUME ["/data"]
EXPOSE 4242
CMD ["node","worker.cjs"]
