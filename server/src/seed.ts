import { PrismaClient } from "@prisma/client";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const prisma = new PrismaClient();

type SampleOrder = {
  reference: string;
  customerName: string;
  email: string;
  service: "POLICE_CERT" | "APOSTILLE" | "FINGERPRINT";
  receivedOn: string;
  stage: string;
  stageSince: string;
  neededBy: string | null;
  heldFrom: string | null;
  holdReason: string | null;
};

const targets = {
  POLICE_CERT: 10,
  APOSTILLE: 7,
  FINGERPRINT: 3,
};

function calculateDueDate(receivedOn: string, days: number): string {
  const date = new Date(`${receivedOn}T00:00:00.000Z`);
  let count = 0;

  while (count < days) {
    date.setUTCDate(date.getUTCDate() + 1);

    const day = date.getUTCDay();

    if (day !== 0 && day !== 6) {
      count++;
    }
  }

  return date.toISOString().slice(0, 10);
}

async function main() {
  const filePath = resolve(process.cwd(), "../orders.json");
  const orders: SampleOrder[] = JSON.parse(
    readFileSync(filePath, "utf-8")
  );

  for (const order of orders) {
    const data = {
      customerName: order.customerName,
      email: order.email.trim().toLowerCase(),
      service: order.service,
      receivedOn: order.receivedOn,
      stage: order.stage,
      stageSince: order.stageSince,
      dueDate: calculateDueDate(
        order.receivedOn,
        targets[order.service]
      ),
      neededBy: order.neededBy,
      heldFrom: order.heldFrom,
      holdReason: order.holdReason,
    };

    await prisma.order.upsert({
      where: { reference: order.reference },
      update: data,
      create: {
        reference: order.reference,
        ...data,
      },
    });
  }

  console.log(`Successfully imported ${orders.length} orders.`);
}

main()
  .catch((error) => {
    console.error("Import failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });