FROM node:22-alpine
WORKDIR /app
COPY --chown=node:node angel/ ./angel/
COPY --chown=node:node public/megahurtz.webp ./public/
COPY --chown=node:node elements/presets/vocals/ ./elements/presets/vocals/
RUN mkdir -p elements/music && chown node:node /app /app/angel
USER node
ENV PORT=3112
EXPOSE 3112
HEALTHCHECK --interval=30s --timeout=5s --start-period=5s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:'+process.env.PORT+'/',{method:'HEAD'}).then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"
CMD ["node", "angel/serve.mjs", "--container"]
