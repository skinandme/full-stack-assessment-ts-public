export const config = {
  databaseUrl: process.env.DATABASE_URL || "postgresql://skinandme:skinandme@localhost:5432/skinandme",
  port: parseInt(process.env.PORT || "9000", 10),
};
