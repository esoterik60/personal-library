const chaiHttp = require('chai-http');
const chai = require('chai');
const assert = chai.assert;
const server = require('../server');

chai.use(chaiHttp);

// chai-http 4 does not work with a plain Express app on newer Node versions,
// so send requests to the running server over HTTP.
const baseUrl = 'http://127.0.0.1:' + (process.env.PORT || 3000);

function createBook(title, done) {
  chai
    .request(baseUrl)
    .post('/api/books')
    .send({ title })
    .end(done);
}

suite('Functional Tests', function () {
  this.timeout(5000);

  test('#example Test GET /api/books', function (done) {
    createBook('Example Book', function (err, res) {
      chai
        .request(baseUrl)
        .get('/api/books')
        .end(function (err, res) {
          assert.equal(res.status, 200);
          assert.isArray(res.body, 'response should be an array');
          assert.property(
            res.body[0],
            'commentcount',
            'Books in array should contain commentcount'
          );
          assert.property(res.body[0], 'title', 'Books in array should contain title');
          assert.property(res.body[0], '_id', 'Books in array should contain _id');
          done();
        });
    });
  });

  suite('Routing tests', function () {
    suite('POST /api/books with title => create book object/expect book object', function () {
      test('Test POST /api/books with title', function (done) {
        chai
          .request(baseUrl)
          .post('/api/books')
          .send({ title: 'Test Book' })
          .end(function (err, res) {
            assert.equal(res.status, 200);
            assert.isString(res.body._id);
            assert.equal(res.body.title, 'Test Book');
            done();
          });
      });

      test('Test POST /api/books with no title given', function (done) {
        chai
          .request(baseUrl)
          .post('/api/books')
          .send({})
          .end(function (err, res) {
            assert.equal(res.status, 200);
            assert.equal(res.text, 'missing required field title');
            done();
          });
      });
    });

    suite('GET /api/books => array of books', function () {
      test('Test GET /api/books', function (done) {
        chai
          .request(baseUrl)
          .get('/api/books')
          .end(function (err, res) {
            assert.equal(res.status, 200);
            assert.isArray(res.body);
            assert.isAtLeast(res.body.length, 1);
            res.body.forEach((book) => {
              assert.property(book, '_id');
              assert.property(book, 'title');
              assert.property(book, 'commentcount');
              assert.isNumber(book.commentcount);
            });
            done();
          });
      });
    });

    suite('GET /api/books/[id] => book object with [id]', function () {
      test('Test GET /api/books/[id] with id not in db', function (done) {
        chai
          .request(baseUrl)
          .get('/api/books/invalid-id')
          .end(function (err, res) {
            assert.equal(res.status, 200);
            assert.equal(res.text, 'no book exists');
            done();
          });
      });

      test('Test GET /api/books/[id] with valid id in db', function (done) {
        createBook('Find Me', function (err, res) {
          const id = res.body._id;
          chai
            .request(baseUrl)
            .get('/api/books/' + id)
            .end(function (err, res) {
              assert.equal(res.status, 200);
              assert.equal(res.body._id, id);
              assert.equal(res.body.title, 'Find Me');
              assert.isArray(res.body.comments);
              done();
            });
        });
      });
    });

    suite('POST /api/books/[id] => add comment/expect book object with id', function () {
      test('Test POST /api/books/[id] with comment', function (done) {
        createBook('Comment Book', function (err, res) {
          const id = res.body._id;
          chai
            .request(baseUrl)
            .post('/api/books/' + id)
            .send({ comment: 'Great book' })
            .end(function (err, res) {
              assert.equal(res.status, 200);
              assert.equal(res.body._id, id);
              assert.equal(res.body.title, 'Comment Book');
              assert.isArray(res.body.comments);
              assert.include(res.body.comments, 'Great book');
              done();
            });
        });
      });

      test('Test POST /api/books/[id] without comment field', function (done) {
        createBook('No Comment Book', function (err, res) {
          const id = res.body._id;
          chai
            .request(baseUrl)
            .post('/api/books/' + id)
            .send({})
            .end(function (err, res) {
              assert.equal(res.status, 200);
              assert.equal(res.text, 'missing required field comment');
              done();
            });
        });
      });

      test('Test POST /api/books/[id] with comment, id not in db', function (done) {
        chai
          .request(baseUrl)
          .post('/api/books/invalid-id')
          .send({ comment: 'Hello' })
          .end(function (err, res) {
            assert.equal(res.status, 200);
            assert.equal(res.text, 'no book exists');
            done();
          });
      });
    });

    suite('DELETE /api/books/[id] => delete book object id', function () {
      test('Test DELETE /api/books/[id] with valid id in db', function (done) {
        createBook('Delete Me', function (err, res) {
          const id = res.body._id;
          chai
            .request(baseUrl)
            .delete('/api/books/' + id)
            .end(function (err, res) {
              assert.equal(res.status, 200);
              assert.equal(res.text, 'delete successful');
              done();
            });
        });
      });

      test('Test DELETE /api/books/[id] with id not in db', function (done) {
        chai
          .request(baseUrl)
          .delete('/api/books/invalid-id')
          .end(function (err, res) {
            assert.equal(res.status, 200);
            assert.equal(res.text, 'no book exists');
            done();
          });
      });
    });
  });
});
