/* global require, describe, test, expect */
const request = require("supertest");
const app = require("./server");

describe("Photo API Tests", () => {

    test("Application should respond to requests", async () => {
        const response = await request(app).get("/");

        expect(response.status).not.toBe(500);
    });

});
