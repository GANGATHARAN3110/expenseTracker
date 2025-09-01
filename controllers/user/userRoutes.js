const express = require("express");
const router = express.Router();
const userController = require("./userController");
const authMiddleware = require("../../middleware/auth");

/**
 * @swagger
 * tags:
 *   name: Users
 *   description: User management endpoints
 */

/**
 * @swagger
 * /users/register:
 *   post:
 *     summary: Register a new user
 *     tags: [Users]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
           schema:
             $ref: '#/components/schemas/UpdateUserRequest'
     responses:
       200:
         description: User updated successfully
         content:
           application/json:
             schema:
               type: object
               properties:
                 message:
                   type: string
                 user:
                   $ref: '#/components/schemas/User'
       400:
         description: Bad request
         content:
           application/json:
             schema:
               $ref: '#/components/schemas/Error'
       401:
         description: Unauthorized
         content:
           application/json:
             schema:
               $ref: '#/components/schemas/Error'
       403:
         description: Forbidden
         content:
           application/json:
             schema:
               $ref: '#/components/schemas/Error'
       404:
         description: User not found
         content:
           application/json:
             schema:
               $ref: '#/components/schemas/Error'
       500:
         description: Internal server error
         content:
           application/json:
             schema:
               $ref: '#/components/schemas/Error'
   delete:
     summary: Delete user by ID
     tags: [Users]
     security:
       - bearerAuth: []
     parameters:
       - in: path
         name: id
         required: true
         schema:
           type: integer
         description: User ID
     responses:
       200:
         description: User deleted successfully
         content:
           application/json:
             schema:
               $ref: '#/components/schemas/Success'
       400:
         description: Bad request
         content:
           application/json:
             schema:
               $ref: '#/components/schemas/Error'
       401:
         description: Unauthorized
         content:
           application/json:
             schema:
               $ref: '#/components/schemas/Error'
       403:
         description: Forbidden
         content:
           application/json:
             schema:
               $ref: '#/components/schemas/Error'
       404:
         description: User not found
         content:
           application/json:
             schema:
               $ref: '#/components/schemas/Error'
       500:
         description: Internal server error
         content:
           application/json:
             schema:
               $ref: '#/components/schemas/Error'
 */
router.put("/:id", authMiddleware("write"), userController.updateUser);
router.delete("/:id", authMiddleware("delete"), userController.deleteUser);

module.exports = router;
   /*     schema:
             $ref: '#/components/schemas/RegisterRequest'
      responses:
       201:
         description: User registered successfully
          content:
            application/json:
              schema:
                type: object
                properties:
                  message:
                    type: string
                  user:
                    $ref: '#/components/schemas/User'
        400:
          description: Bad request
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/Error'
        409:
          description: Username already exists
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/Error'
        500:
          description: Internal server error
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/Error'
 */
router.post("/register", userController.registerUser);

/**
 * @swagger
 * /users/login:
 *   post:
 *     summary: Login user
 *     tags: [Users]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/LoginRequest'
 *     responses:
 *       200:
 *         description: Login successful
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 token:
 *                   type: string
 *                   description: JWT token
 *                 message:
 *                   type: string
 *       401:
 *         description: Invalid credentials
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       400:
 *         description: Bad request
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.post("/login", userController.loginUser);

/**
 * @swagger
 * /users:
 *   get:
 *     summary: Get all users
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of users
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 users:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/User'
 *                 count:
 *                   type: integer
 *       401:
 *         description: Unauthorized
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       403:
 *         description: Forbidden
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get("/", authMiddleware("read"), userController.getAllUsers);

/**
 * @swagger
 * /users/{username}:
 *   get:
 *     summary: Get user by username
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: username
 *         required: true
 *         schema:
 *           type: string
 *         description: Username of the user to get
 *     responses:
 *       200:
 *         description: User found
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 user:
 *                   $ref: '#/components/schemas/User'
 *       400:
 *         description: Bad request
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       401:
 *         description: Unauthorized
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       404:
 *         description: User not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get("/:username", authMiddleware("read"), userController.getUserByUsername);

