const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const authController = (pool) => {
  const register = async (req, res) => {
    const { username, email, password, full_name } = req.body;
    
    if (!username || !email || !password) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    try {
      const hashedPassword = await bcrypt.hash(password, 10);
      const connection = await pool.getConnection();
      
      await connection.execute(
        'INSERT INTO users (username, email, password, full_name) VALUES (?, ?, ?, ?)',
        [username, email, hashedPassword, full_name || username]
      );
      
      connection.release();
      res.json({ message: 'User registered successfully' });
    } catch (error) {
      if (error.code === 'ER_DUP_ENTRY') {
        return res.status(400).json({ error: 'Username or email already exists' });
      }
      console.error(error);
      res.status(500).json({ error: 'Registration failed' });
    }
  };

  const login = async (req, res) => {
    const { username, password } = req.body;
    
    if (!username || !password) {
      return res.status(400).json({ error: 'Missing username or password' });
    }

    try {
      const connection = await pool.getConnection();
      const [[user]] = await connection.execute(
        'SELECT * FROM users WHERE username = ?',
        [username]
      );
      
      if (!user) {
        connection.release();
        return res.status(401).json({ error: 'Invalid credentials' });
      }

      const isPasswordValid = await bcrypt.compare(password, user.password);
      
      if (!isPasswordValid) {
        connection.release();
        return res.status(401).json({ error: 'Invalid credentials' });
      }

      const token = jwt.sign(
        { id: user.id, username: user.username },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN }
      );

      connection.release();
      res.json({
        token,
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
          full_name: user.full_name,
          city: user.city,
        },
      });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: 'Login failed' });
    }
  };

  return { register, login };
};

module.exports = authController;