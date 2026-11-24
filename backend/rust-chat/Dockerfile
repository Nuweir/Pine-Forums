FROM rust:1.82-bookworm AS builder

WORKDIR /app

COPY . .

RUN cargo build --release --bin rust-chat

FROM debian:bookworm-slim

RUN apt-get update && apt-get install -y --no-install-recommends \
    ca-certificates \
    && rm -rf /var/lib/apt/lists/*

COPY --from=builder /app/target/release/rust-chat /usr/local/bin/rust-chat

EXPOSE 4000

CMD ["/usr/local/bin/rust-chat"]
