import { NativeConnection, Worker } from "@temporalio/worker";
import * as activities from "./activities";
import { TEMPORAL_ADDRESS, TEMPORAL_NAMESPACE, TASK_QUEUE } from "./config";

async function run(): Promise<void> {
  const connection = await NativeConnection.connect({ address: TEMPORAL_ADDRESS });
  const worker = await Worker.create({
    connection,
    namespace: TEMPORAL_NAMESPACE,
    taskQueue: TASK_QUEUE,
    workflowsPath: require.resolve("./workflows"),
    activities
  });
  await worker.run();
}

run().catch((error) => {
  console.error(error);
  process.exit(1);
});
