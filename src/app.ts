import cookieParser from "cookie-parser";
import express,{ Application, Request, Response, Router,} from "express";
import cors from "cors";
import router from "./app/route/routes";
import globalErrorHandler from "./app/midleware/globalErrorHandler";
import swaggerUi from "swagger-ui-express";
import swaggerSpec from "./app/config/swagger";

const app:Application = express();
app.use(express.json({ limit: "500mb" }));
app.use(express.urlencoded({ limit: "500mb", extended: true }));
app.use(cookieParser());
app.use(express.json());

app.use(
  cors({
    origin: true,
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
  }),
);

app.use("/docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

app.get("/", (req: Request, res: Response) => {
  res.send("Server is running");
});

app.use("/api/v1", router);

app.use(globalErrorHandler);

export default app;
