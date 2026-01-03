import express from "express";
import { createClient } from "redis";
import axios from "axios";

const app = express();

const redisClient = createClient();
redisClient.connect().then((data) => {
  console.log("redis connected");
});

redisClient.on("error", (err) => {
  console.log("redis error", err);
});

app.get("/:comments", async (req, res) => {
  try {
    let comment = req.params.comments;
    let results;
    let isCached = false;

    let cacheData = await redisClient.get(comment);
    if (cacheData) {
      isCached = true;
      results = JSON.parse(cacheData);
    } else {
      results = await axios.get("https://jsonplaceholder.typicode.com/posts");
      results = results.data;
      await redisClient.set(comment, JSON.stringify(results), {
        EX: 60,
        NX: true,
      });
      // redisClient.setEx(comment, 3600, results.data);
    }
    res.send({
      fromCache: isCached,
      data: results,
    });
  } catch (error) {
    console.log(error);
  }
});

app.listen(3001, () => {
  console.log("server run at port 3001");
});
