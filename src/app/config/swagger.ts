
import swaggerJsdoc from "swagger-jsdoc";

const response = (description: string) => ({ description });
const secured = { bearerAuth: [] };
const jsonBody = (schema: string) => ({
  required: true,
  content: {
    "application/json": {
      schema: { $ref: `#/components/schemas/${schema}` },
    },
  },
});

const options: swaggerJsdoc.Options = {
  definition: {
    openapi: "3.0.0",

    info: {
      title: "Group Chat API",
      version: "1.0.0",
      description: "API documentation for Group Chat Backend",
    },

    servers: [
      {
        url: "http://localhost:8001/api/v1",
        description: "Local Development",
      },
      {
        url: process.env.API_BASE_URL || "https://group-chat-seven-amber.vercel.app/api/v1",
        description: "Production Server",
      },
    ],

    components: {
      securitySchemes: {
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT",
        },
      },
      schemas: {
        ApiResponse: {
          type: "object",
          properties: {
            success: { type: "boolean" },
            message: { type: "string" },
            data: {},
            meta: { type: "object", additionalProperties: true },
          },
        },
        LoginRequest: {
          type: "object",
          required: ["email", "password"],
          properties: {
            email: { type: "string", format: "email" },
            password: { type: "string", format: "password" },
          },
        },
        CreateUserRequest: {
          type: "object",
          required: ["name", "email", "password"],
          properties: {
            name: { type: "string" },
            email: { type: "string", format: "email" },
            password: { type: "string", format: "password" },
            profile: { type: "string" },
            location: { type: "string" },
            phoneNumber: { type: "string" },
          },
        },
        UserUpdateRequest: {
          type: "object",
          properties: {
            name: { type: "string" },
            email: { type: "string", format: "email" },
            password: { type: "string", format: "password" },
            profile: { type: "string" },
            location: { type: "string" },
            phoneNumber: { type: "string" },
          },
        },
        ChangePasswordRequest: {
          type: "object",
          required: ["oldPassword", "newPassword", "confirmPassword"],
          properties: {
            oldPassword: { type: "string", format: "password" },
            newPassword: { type: "string", format: "password" },
            confirmPassword: { type: "string", format: "password" },
          },
        },
        ResendOtpRequest: {
          type: "object",
          required: ["email"],
          properties: { email: { type: "string", format: "email" } },
        },
        VerifyOtpRequest: {
          type: "object",
          required: ["token", "otp"],
          properties: {
            token: { type: "string" },
            otp: { type: "integer" },
          },
        },
        GroupNameRequest: {
          type: "object",
          required: ["name"],
          properties: { name: { type: "string" } },
        },
        JoinGroupRequest: {
          type: "object",
          required: ["inviteCode"],
          properties: { inviteCode: { type: "string" } },
        },
        TransferAdminRequest: {
          type: "object",
          required: ["userId"],
          properties: { userId: { type: "string" } },
        },
        SendMessageRequest: {
          type: "object",
          properties: {
            text: { type: "string" },
            imgUrl: { type: "string", format: "uri" },
          },
        },
      },
    },
    paths: {
      "/auth/login": {
        post: {
          summary: "Log in",
          tags: ["Authentication"],
          requestBody: jsonBody("LoginRequest"),
          responses: { 200: response("Login successful; returns access and refresh tokens"), 401: response("Invalid credentials") },
        },
      },
      "/auth/change-password": {
        patch: {
          summary: "Change the signed-in user's password",
          tags: ["Authentication"],
          security: [secured],
          requestBody: jsonBody("ChangePasswordRequest"),
          responses: { 200: response("Password changed"), 401: response("Authentication required") },
        },
      },
      "/otp/resend-otp": {
        post: {
          summary: "Send a verification OTP",
          tags: ["OTP"],
          requestBody: jsonBody("ResendOtpRequest"),
          responses: { 200: response("OTP sent") },
        },
      },
      "/otp/verify-otp": {
        post: {
          summary: "Verify an OTP",
          tags: ["OTP"],
          requestBody: jsonBody("VerifyOtpRequest"),
          responses: { 200: response("OTP verified") },
        },
      },
      "/user": {
        get: {
          summary: "List active users",
          tags: ["Users"],
          responses: { 200: response("Users returned") },
        },
        post: {
          summary: "Register a user",
          tags: ["Users"],
          requestBody: jsonBody("CreateUserRequest"),
          responses: { 200: response("User created; returns verification token") },
        },
      },
      "/user/{id}": {
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
        get: {
          summary: "Get a user by ID",
          tags: ["Users"],
          responses: { 200: response("User returned"), 404: response("User not found") },
        },
        patch: {
          summary: "Update a user",
          tags: ["Users"],
          requestBody: jsonBody("UserUpdateRequest"),
          responses: { 200: response("User updated") },
        },
        delete: {
          summary: "Delete a user",
          tags: ["Users"],
          responses: { 200: response("User deleted") },
        },
      },
      "/content": {
        get: {
          summary: "Get site content",
          tags: ["Content"],
          parameters: [
            { name: "key", in: "query", required: false, schema: { type: "string" } },
          ],
          responses: { 200: response("Site content returned") },
        },
      },
      "/content/{id}": {
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
        patch: {
          summary: "Update site content",
          tags: ["Content"],
          requestBody: { required: true, content: { "application/json": { schema: { type: "object", additionalProperties: true } } } },
          responses: { 200: response("Content updated") },
        },
      },
      "/notification": {
        get: {
          summary: "Get the signed-in user's notifications",
          tags: ["Notifications"],
          security: [secured],
          responses: { 200: response("Notifications returned") },
        },
        patch: {
          summary: "Mark notifications as read",
          tags: ["Notifications"],
          security: [secured],
          responses: { 200: response("Notifications marked as read") },
        },
        delete: {
          summary: "Delete the signed-in user's notifications",
          tags: ["Notifications"],
          security: [secured],
          responses: { 200: response("Notifications deleted") },
        },
      },
      "/chats": {
        get: {
          summary: "List the signed-in user's chats",
          tags: ["Chats"],
          security: [secured],
          responses: { 200: response("Chats returned") },
        },
      },
      "/chats/{userId}": {
        parameters: [{ name: "userId", in: "path", required: true, schema: { type: "string" } }],
        post: {
          summary: "Get or create a direct chat with a user",
          tags: ["Chats"],
          security: [secured],
          responses: { 200: response("Chat returned") },
        },
      },
      "/chats/{chatId}/messages": {
        parameters: [{ name: "chatId", in: "path", required: true, schema: { type: "string" } }],
        get: {
          summary: "Get messages in a direct chat",
          tags: ["Chats"],
          security: [secured],
          responses: { 200: response("Messages returned") },
        },
        post: {
          summary: "Send a direct chat message",
          tags: ["Chats"],
          security: [secured],
          requestBody: jsonBody("SendMessageRequest"),
          responses: { 201: response("Message sent") },
        },
      },
      "/chats/{chatId}/read": {
        parameters: [{ name: "chatId", in: "path", required: true, schema: { type: "string" } }],
        patch: {
          summary: "Mark direct chat messages as seen",
          tags: ["Chats"],
          security: [secured],
          responses: { 200: response("Messages marked as seen") },
        },
      },
      "/groups": {
        get: {
          summary: "List the signed-in user's groups",
          tags: ["Groups"],
          security: [secured],
          responses: { 200: response("Groups returned") },
        },
        post: {
          summary: "Create a group",
          tags: ["Groups"],
          security: [secured],
          requestBody: jsonBody("GroupNameRequest"),
          responses: { 201: response("Group created") },
        },
      },
      "/groups/join": {
        post: {
          summary: "Join a group using an invite code",
          tags: ["Groups"],
          security: [secured],
          requestBody: jsonBody("JoinGroupRequest"),
          responses: { 200: response("Group joined") },
        },
      },
      "/groups/{groupId}": {
        parameters: [{ name: "groupId", in: "path", required: true, schema: { type: "string" } }],
        get: {
          summary: "Get group details",
          tags: ["Groups"],
          security: [secured],
          responses: { 200: response("Group details returned") },
        },
        patch: {
          summary: "Rename a group",
          tags: ["Groups"],
          security: [secured],
          requestBody: jsonBody("GroupNameRequest"),
          responses: { 200: response("Group renamed") },
        },
        delete: {
          summary: "Delete a group",
          tags: ["Groups"],
          security: [secured],
          responses: { 200: response("Group deleted") },
        },
      },
      "/groups/{groupId}/leave": {
        parameters: [{ name: "groupId", in: "path", required: true, schema: { type: "string" } }],
        delete: {
          summary: "Leave a group",
          tags: ["Groups"],
          security: [secured],
          responses: { 200: response("Group left") },
        },
      },
      "/groups/{groupId}/admin": {
        parameters: [{ name: "groupId", in: "path", required: true, schema: { type: "string" } }],
        patch: {
          summary: "Transfer group admin role",
          tags: ["Groups"],
          security: [secured],
          requestBody: jsonBody("TransferAdminRequest"),
          responses: { 200: response("Admin role transferred") },
        },
      },
      "/groups/{groupId}/members/{userId}": {
        parameters: [
          { name: "groupId", in: "path", required: true, schema: { type: "string" } },
          { name: "userId", in: "path", required: true, schema: { type: "string" } },
        ],
        delete: {
          summary: "Remove a member from a group",
          tags: ["Groups"],
          security: [secured],
          responses: { 200: response("Member removed") },
        },
      },
      "/groups/{groupId}/messages": {
        parameters: [{ name: "groupId", in: "path", required: true, schema: { type: "string" } }],
        get: {
          summary: "Get group messages",
          tags: ["Groups"],
          security: [secured],
          parameters: [
            { name: "cursor", in: "query", required: false, schema: { type: "string" } },
            { name: "limit", in: "query", required: false, schema: { type: "integer", default: 20 } },
          ],
          responses: { 200: response("Messages returned") },
        },
      },
    },
  },

  apis: ["./src/app/modules/**/*.ts"],
};

const swaggerSpec = swaggerJsdoc(options);

export default swaggerSpec;
