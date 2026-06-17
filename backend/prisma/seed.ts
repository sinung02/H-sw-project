import bcrypt from "bcryptjs";
import { PrismaClient, Role } from "@prisma/client";

const prisma = new PrismaClient();

const colors = ["#ef767a", "#456990", "#49beaa", "#eeB868", "#7d5ba6"];

async function upsertUser(username: string, email: string, password: string, diaryName: string, role: Role) {
  const passwordHash = await bcrypt.hash(password, 10);
  return prisma.user.upsert({
    where: { username },
    update: { email, diaryName, role, passwordHash },
    create: { username, email, diaryName, role, passwordHash }
  });
}

async function main() {
  const admin = await upsertUser("admin", "admin@imagediary.local", "admin1234", "관리자 일기장", Role.ADMIN);
  const user = await upsertUser("demo", "demo@imagediary.local", "demo1234", "데모의 그림일기", Role.USER);

  const diaries = [
    { date: "20260601", title: "새로운 달의 시작", content: "달력에 첫 일기를 남겼다. 작은 기록이 모이면 한 달의 분위기가 보인다.", feelingCode: 1, weatherCode: 1 },
    { date: "20260608", title: "비 오는 오후", content: "창밖 소리를 들으면서 오늘 있었던 일을 천천히 적었다.", feelingCode: 2, weatherCode: 3 },
    { date: "20260615", title: "발표 준비", content: "서비스 흐름을 점검하고 화면별 시연 순서를 정리했다.", feelingCode: 1, weatherCode: 2 }
  ];

  for (const diary of diaries) {
    await prisma.diary.upsert({
      where: { userId_date: { userId: user.id, date: diary.date } },
      update: diary,
      create: { ...diary, userId: user.id }
    });
  }

  const specialDates = [
    { date: "20260620", type: 1, name: "프로젝트 발표", color: colors[0] },
    { date: "20260616", type: 2, name: "첫 그림일기", color: colors[2] }
  ];

  for (const item of specialDates) {
    const exists = await prisma.specialDate.findFirst({ where: { userId: user.id, date: item.date, name: item.name } });
    if (!exists) await prisma.specialDate.create({ data: { ...item, userId: user.id } });
  }

  await prisma.diary.upsert({
    where: { userId_date: { userId: admin.id, date: "20260610" } },
    update: { title: "관리자 점검", content: "사용자 수와 일기 수를 확인했다.", feelingCode: 2, weatherCode: 1 },
    create: { userId: admin.id, date: "20260610", title: "관리자 점검", content: "사용자 수와 일기 수를 확인했다.", feelingCode: 2, weatherCode: 1 }
  });
}

main()
  .finally(async () => prisma.$disconnect())
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
