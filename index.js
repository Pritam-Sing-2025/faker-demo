const { faker } = require('@faker-js/faker');
const mysql = require('mysql2');
const express = require('express');
const ejs = require('ejs');
const app = express();
const path = require('path');
const methodOverride = require('method-override');

app.use(methodOverride("_method"));
app.use(express.urlencoded({ extended: true }));
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

const connection = mysql.createConnection({
  host: "localhost",
  user: "appuser",
  database: "delta_app",
  password: "mypassword123"
});

let getRandomUser = () => {
  return [
    faker.string.uuid(),
    faker.internet.username(),
    faker.internet.email(),
    faker.internet.password(),
  ];
};

// For single entry -> user
// let q = "INSERT INTO user (id, usernmae, email, password) VALUES (?, ?, ?, ?)";
// let user = ["123", "ryan45", "ryan45@gmail.com", "ryan1234"];

// For multiple entries -> [users]
// let q = "INSERT INTO user (id, usernmae, email, password) VALUES ? ";
// // let users = [
// //   ["123b", "ryan45b", "ryan45b@gmail.com", "ryan1234b"],
// //   ["123c", "ryan45c", "ryan45c@gmail.com", "ryan1234c"]
// // ];

// let data = [];
// for (let i = 1; i <= 100; i++) {
//   data.push(getRandomUser());
// }


app.get("/", (req, res) => {
  let q = `SELECT count(*) FROM user`;
  try {
    connection.query(q, (err, result) => {
      if (err) throw err;
      let count = result[0]["count(*)"];
      res.render("home.ejs", { count });
    });
  } catch (err) {
    console.log(err);
    res.send("Some f ups")
  }
});

app.get("/users", (req, res) => {
  let q = `SELECT * FROM user`;
  try {
    connection.query(q, (err, users) => {  // instead of result we can write users as well, it is just a variable name
      if (err) throw err;
      res.render("showusers.ejs", { users });
    });
  } catch (err) {
    console.log(err);
    res.send("Some f ups")
  }
});

// app.get("/users/:id/edit", (req, res) => {
//   let { id } = req.params;
//   let q = `SELECT * FROM user WHERE ID = '?'`;
//   try {
//     connection.query(q, [id], (err, result) => {
//       if (err) throw err;
//       // let user = result[0];
//       res.render("edit.ejs", { user: result[0] });
//     });
//   } catch (err) {
//     console.log(err);
//   }
// });

app.get("/users/:id/edit", (req, res) => {
  let { id } = req.params;

  let q = `SELECT * FROM user WHERE id = ?`;

  connection.query(q, [id], (err, result) => {
    if (err) {
      console.log(err);
      return res.send("DB error");
    }

    if (result.length === 0) {
      return res.send("User not found");
    }

    res.render("edit.ejs", { user: result[0] });
  });
});

app.patch("/users/:id", (req, res) => {
  let { id } = req.params;
  let { password: formPass, username: newUserNane } = req.body;
  let q = `SELECT * FROM user WHERE id = ?`;
  try {
    connection.query(q, [id], (err, result) => {
      if (err) throw err;
      let user = result[0];
      if (formPass != user.password) {
        res.send("Incorrect password");
      } else {
        let q2 = `UPDATE user SET username = ? WHERE id = ?`;
        connection.query(q2, [newUserNane, id], (err) => {
          if (err) throw err;
          res.redirect("/users");
        });
      }
    });  
  } catch (err) {
    console.log(err);
  }
});

app.post("/users", (req, res) => {
  let id = faker.string.uuid();
  let { username, email, password } = req.body;
  // let q = `INSERT INTO user (id, username, email, password) VALUES ('${id}', '${username}', '${email}', '${password}')`;
  let q = `INSERT INTO user (id, username, email, password) VALUES (?, ?, ?, ?)`;
  connection.query(q, [id, username, email, password], (err, result) => {
    if (err) throw err;
    res.redirect("/users");
  })
});

app.get("/users/addnewuser", (req, res) => {
  res.render("addnewuser.ejs");
});

app.delete("/users/:id", (req, res) => {
  // let id = req.params.id;
  let { id } = req.params;
  let q = `DELETE FROM user WHERE id = ?`;
  connection.query(q, [id], (err) => {
    if (err) throw err;
    res.redirect("/users");
  });
});

app.listen(8080, () => {
  console.log("Server is running on port 8080");
});






// for mysql window
// command-> sudo /usr/local/mysql/bin/mysql
// password-> 
// exit-> quit