const http = require("http");// Movie API project
const fs = require("fs");

const server = http.createServer((req, res) => {

  // GET all movies
  if (req.method === "GET" && req.url === "/movies") {
    const data = fs.readFileSync("data.json");

    res.writeHead(200, { "Content-Type": "application/json" });
    return res.end(data);
  }

  // GET single movie
  if (req.method === "GET" && req.url.startsWith("/movies/")) {
    const id = parseInt(req.url.split("/")[2]);

    const data = fs.readFileSync("data.json");
    const movies = JSON.parse(data);

    const movie = movies.find(m => m.id === id);

    if (!movie) {
      res.writeHead(404);
      return res.end("Movie not found");
    }

    res.writeHead(200, { "Content-Type": "application/json" });
    return res.end(JSON.stringify(movie));
  }

  // POST new movie
  if (req.method === "POST" && req.url === "/movies") {
    let body = "";

    req.on("data", chunk => {
      body += chunk.toString();
    });

    req.on("end", () => {
      const newMovie = JSON.parse(body);

      const data = fs.readFileSync("data.json");
      const movies = JSON.parse(data);

      newMovie.id = movies.length + 1;

      movies.push(newMovie);

      fs.writeFileSync("data.json", JSON.stringify(movies, null, 2));

      res.writeHead(201, { "Content-Type": "application/json" });
      res.end(JSON.stringify(newMovie));
    });

    return;
  }
  // Added PUT and DELETE functionality
  // PUT update movie
  if (req.method === "PUT" && req.url.startsWith("/movies/")) {
    const id = parseInt(req.url.split("/")[2]);
    let body = "";

    req.on("data", chunk => {
      body += chunk.toString();
    });

    req.on("end", () => {
      const updatedData = JSON.parse(body);

      const data = fs.readFileSync("data.json");
      const movies = JSON.parse(data);

      const index = movies.findIndex(m => m.id === id);

      if (index === -1) {
        res.writeHead(404);
        return res.end("Movie not found");
      }

      movies[index] = { ...movies[index], ...updatedData };

      fs.writeFileSync("data.json", JSON.stringify(movies, null, 2));

      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(JSON.stringify(movies[index]));
    });

    return;
  }

  // DELETE movie
  if (req.method === "DELETE" && req.url.startsWith("/movies/")) {
    const id = parseInt(req.url.split("/")[2]);

    const data = fs.readFileSync("data.json");
    const movies = JSON.parse(data);

    const exists = movies.some(m => m.id === id);
    if (!exists) {
      res.writeHead(404);
      return res.end("Movie not found");
    }

    const newMovies = movies.filter(m => m.id !== id);

    fs.writeFileSync("data.json", JSON.stringify(newMovies, null, 2));

    res.writeHead(200);
    return res.end("Deleted");
  }

  // default route
  res.writeHead(404);
  res.end("Not found");
});

server.listen(3000, () => {
  console.log("Server running on http://localhost:3000");
});