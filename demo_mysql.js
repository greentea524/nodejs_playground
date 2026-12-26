const mysql = require('mysql2');
require('dotenv').config({ quiet: true });

const pool = mysql.createPool({
    connectionLimit: 100,
    host: process.env.host,
    user: process.env.user,
    password: process.env.password,
    database: process.env.database
  });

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

async function main() {
    console.log(process.env.database);
    // only update when run with: node demo_mysql.js --update
    const doUpdate = process.argv.includes('--update');
    try {
        const tasks = [
            queryRow('dphong'),
        ];
        if (doUpdate) {
            tasks.push(updateRow({
                "user": "dphong",
                "value": "Just updating a note"
            }));
        }
        await Promise.all(tasks);
    } finally {
        // close the pool so the script can exit
        pool.end((err) => {
            if (err) {
                console.error(err);
            }
        });
    }
}

main();
