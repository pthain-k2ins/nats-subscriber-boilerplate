import dotenv from "dotenv";
import { z } from "zod";

/*** Validate Environment Variables ***/
dotenv.config();

const envVarSchema = z.object({
  PORT: z.string().default("80"),
  LOG_LEVEL: z.string().default("info"),
  NATS_BASE_URL: z.string(),
});

//Add env vars to process.env.<VAR> for intellisense (e.g. type `process.env.` to get options!)
declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace NodeJS {
    // eslint-disable-next-line @typescript-eslint/no-empty-object-type
    interface ProcessEnv extends z.infer<typeof envVarSchema> {}
  }
}

function ensureEnvVarsExist() {
  const parsedEnvVars = envVarSchema.safeParse(process.env);
  if (!parsedEnvVars.success) {
    throw new Error("env vars not set correctly.", { cause: parsedEnvVars.error });
  }
  process.env = { ...process.env, ...parsedEnvVars.data }; //Set defaults...
}

export { ensureEnvVarsExist };
