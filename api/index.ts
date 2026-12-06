
// import app from "../src/app";
// import prisma from "../src/app/config/prisma";

// export default async function handler(req: any, res: any) {
//   try {
//     await prisma.$connect();
//     return app(req, res);
//   } catch (error) {
//     console.error("API initialization error:", error);

//     return res.status(500).json({
//       success: false,
//       message: "Internal server error",
//     });
//   }
// }


import app from "../src/app";

export default app;
