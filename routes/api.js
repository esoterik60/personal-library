'use strict';

const crypto = require('crypto');

const books = [];

function newId() {
  return crypto.randomBytes(12).toString('hex');
}

module.exports = function (app) {
  app.route('/api/books')
    .get(function (req, res) {
      res.json(
        books.map((book) => ({
          _id: book._id,
          title: book.title,
          commentcount: book.comments.length,
        }))
      );
    })

    .post(function (req, res) {
      const title = req.body.title;
      if (!title) return res.send('missing required field title');

      const book = { _id: newId(), title, comments: [] };
      books.push(book);
      res.json({ _id: book._id, title: book.title });
    })

    .delete(function (req, res) {
      books.length = 0;
      res.send('complete delete successful');
    });

  app.route('/api/books/:id')
    .get(function (req, res) {
      const book = books.find((item) => item._id === req.params.id);
      if (!book) return res.send('no book exists');
      res.json({ _id: book._id, title: book.title, comments: book.comments });
    })

    .post(function (req, res) {
      const book = books.find((item) => item._id === req.params.id);
      if (!book) return res.send('no book exists');

      const comment = req.body.comment;
      if (!comment) return res.send('missing required field comment');

      book.comments.push(comment);
      res.json({ _id: book._id, title: book.title, comments: book.comments });
    })

    .delete(function (req, res) {
      const index = books.findIndex((item) => item._id === req.params.id);
      if (index === -1) return res.send('no book exists');

      books.splice(index, 1);
      res.send('delete successful');
    });
};
