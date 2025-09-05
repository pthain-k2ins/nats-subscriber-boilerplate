import { connect, type Msg } from "nats";
import { ensureEnvVarsExist } from "./util/env.ts";
import { initLogger } from "./util/logger.ts";
import z from "zod";

ensureEnvVarsExist();
const logger = initLogger();

async function listenForEvent(topic: string, eventHandler: (msg: Msg) => Promise<void> | void) {
  const nc = await connect({ servers: process.env.NATS_BASE_URL });
  logger.info(`Connected to NATS at ${process.env.NATS_BASE_URL}, listening for "${topic}"`);
  const sub = nc.subscribe(topic);
  //Infinite loop listening for messages
  for await (const msg of sub) {
    logger.info(`Received message: ${msg.data.toString()}`);
    await eventHandler(msg);
  }
  await nc.drain();
}

// Sample event handler
function logEvent(msg: Msg) {
  logger.info(`Received event: ${msg.data.toString()}`);
}

await listenForEvent("broker.added", logEvent);
