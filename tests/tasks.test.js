const request = require("supertest");
const mongoose = require("mongoose");
const app = require("../app");
const Task = require("../models/Task");

// CRUD tests need a real MongoDB. They run locally / in Docker Compose
// where MONGO_URI is set, and are skipped in plain CI without a database.
const hasDb = Boolean(process.env.MONGO_URI);
const describeDb = hasDb ? describe : describe.skip;

describeDb("Tasks API (requires MONGO_URI)", () => {
  beforeAll(async () => {
    await mongoose.connect(process.env.MONGO_URI);
  });

  afterAll(async () => {
    await mongoose.connection.close();
  });

  beforeEach(async () => {
    await Task.deleteMany({});
  });

  test("POST /api/tasks creates a task, GET lists it, DELETE removes it", async () => {
    const created = await request(app)
      .post("/api/tasks")
      .send({ title: "Write Lab 10 report", description: "Docker + Railway + CI" });
    expect(created.statusCode).toBe(201);
    expect(created.body.title).toBe("Write Lab 10 report");
    expect(created.body.done).toBe(false);

    const list = await request(app).get("/api/tasks");
    expect(list.statusCode).toBe(200);
    expect(list.body).toHaveLength(1);

    const removed = await request(app).delete(`/api/tasks/${created.body._id}`);
    expect(removed.statusCode).toBe(200);

    const after = await request(app).get("/api/tasks");
    expect(after.body).toHaveLength(0);
  });

  test("POST /api/tasks without a title fails validation (500)", async () => {
    const res = await request(app).post("/api/tasks").send({});
    expect(res.statusCode).toBe(500);
  });
});
