const express = require("express");
const app = express();
const mysql = require('mysql2');
require('dotenv').config({ quiet: true });

const pool = mysql.createPool({
    connectionLimit: 100,
    host: process.env.host,
    user: process.env.user,
    password: process.env.password,
    database: process.env.database
  });

// app.get("/",(req,res) => {
//     pool.getConnection((err, connection) => {
//         if(err) throw err;
//         console.log('connected as id ' + connection.threadId);
//         connection.query('SELECT * from users LIMIT 1', (err, rows) => {
//             connection.release(); // return the connection to pool
//             if(err) throw err;
//             console.log('The data from users table are: \n', rows);
//         });
//     });
// });

// app.listen(3000, () => {
//     console.log('Server is running at port 3000');
// });

// query rows in the table

function queryRow(userName) {
    let selectQuery = 'SELECT * FROM ?? WHERE ?? = ?';    
    let query = mysql.format(selectQuery,["users","username", userName]);
    // query = SELECT * FROM `users` where `username` = 'dphong'
    return new Promise((resolve) => {
        pool.query(query,(err, data) => {
            if(err) {
                console.error(err);
                return resolve();
            }
            // rows fetch
            console.log(data);
            resolve();
        });
    });
    
}

// add rows in the table

function addRow(data) {
    let insertQuery = 'INSERT INTO ?? (??,??) VALUES (?,?)';
    let query = mysql.format(insertQuery,["users","username","notes",data.user,data.value]);
    return new Promise((resolve) => {
        pool.query(query,(err, response) => {
            if(err) {
                console.error(err);
                return resolve();
            }
            // rows added
            console.log("id " + response.insertId + " has been added.");
            resolve();
        });
    });
}

// update rows

function updateRow(data) {
    let updateQuery = "UPDATE ?? SET ?? = ? WHERE ?? = ?";
    let query = mysql.format(updateQuery,["users","notes",data.value,"username",data.user]);
    // query = UPDATE `todo` SET `notes`='Hello' WHERE `name`='shahid'
    return new Promise((resolve) => {
        pool.query(query,(err, response) => {
            if(err) {
                console.error(err);
                return resolve();
            }
            // rows updated
            console.log(response.affectedRows + " row has been updated.");
            resolve();
        });
    });
}

function deleteRow(userId) {
    let deleteQuery = "DELETE from ?? where ?? = ?";
    let query = mysql.format(deleteQuery, ["users", "id", userId]);
    // query = DELETE from `todo` where `id`='2';
    return new Promise((resolve) => {
        pool.query(query,(err, response) => {
            if(err) {
                console.error(err);
                return resolve();
            }
            // rows deleted
            console.log(response.affectedRows + " row has been deleted");
            resolve();
        });
    });
}

// timeout just to avoid firing query before connection happens

setTimeout(async () => {
    console.log(process.env.database);
    try {
        // call the function
        // select rows
        await Promise.all([
            queryRow('dphong'),
            // addRow({
            //     "user": "Shahid",
            //     "value": "Just adding a note"
            // }),
            // update row
            updateRow({
                "user": "dphong",
                "value": "Just updating a note"
            }),
            // deleteRow(2),
        ]);
    } finally {
        // close the pool so the script can exit
        pool.end((err) => {
            if (err) {
                console.error(err);
            }
        });
    }
},2000);
