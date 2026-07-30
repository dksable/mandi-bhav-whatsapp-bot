FROM node:22-bookworm-slim AS whisper

ARG WHISPER_CPP_REF=v1.7.6
ARG WHISPER_MODEL=tiny

RUN apt-get update \
  && apt-get install -y --no-install-recommends \
    ca-certificates \
    cmake \
    curl \
    g++ \
    git \
    make \
  && rm -rf /var/lib/apt/lists/*

WORKDIR /build
RUN git clone --depth 1 --branch "${WHISPER_CPP_REF}" https://github.com/ggerganov/whisper.cpp.git
WORKDIR /build/whisper.cpp
RUN cmake -B build -DCMAKE_BUILD_TYPE=Release \
  && cmake --build build --config Release -j 2 \
  && mkdir -p /out/whisper /out/models \
  && cp build/bin/whisper-cli /out/whisper/whisper-cli \
  && ./models/download-ggml-model.sh "${WHISPER_MODEL}" \
  && cp "models/ggml-${WHISPER_MODEL}.bin" "/out/models/ggml-${WHISPER_MODEL}.bin"

FROM node:22-bookworm-slim AS app

ENV NODE_ENV=production
ENV PORT=3000
ENV WHISPER_BINARY_PATH=/app/whisper/whisper-cli
ENV WHISPER_MODEL_PATH=/app/models/ggml-tiny.bin
ENV FFMPEG_BINARY_PATH=ffmpeg
ENV FFPROBE_BINARY_PATH=ffprobe

RUN apt-get update \
  && apt-get install -y --no-install-recommends \
    ffmpeg \
    ca-certificates \
  && rm -rf /var/lib/apt/lists/*

WORKDIR /app

COPY package*.json ./
RUN npm ci --include=dev

COPY . .
COPY --from=whisper /out/whisper ./whisper
COPY --from=whisper /out/models ./models

RUN npm run build \
  && npm prune --omit=dev \
  && chown -R node:node /app

USER node

EXPOSE 3000

CMD ["npm", "start"]
