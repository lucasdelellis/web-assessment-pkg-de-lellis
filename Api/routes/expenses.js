/**
 * @openapi
 * tags:
 *  name: Expenses
 *  description: User expenses management
 */

/**
 * @openapi
 * components:
 *   schemas:
 *     Expense:
 *       type: object
 *       properties:
 *         _id:
 *           $ref: '#/components/definitions/ObjectId'
 *         description:
 *           type: string
 *           maxLength: 100
 *           example: Office supplies
 *         category:
 *           type: string
 *           example: Office
 *         amount:
 *           type: number
 *           exclusiveMinimum: 0
 *           example: 49.99
 *         user:
 *           type: object
 *           properties:
 *             id:
 *               $ref: '#/components/definitions/ObjectId'
 *         createdAt:
 *           type: string
 *           format: date-time
 */

const express = require('express');
const controller = require('../controllers/expenses');
const { isAuth } = require('../middlewares/isAuth');
const rbac = require('../middlewares/rbac');
const { validator } = require('../middlewares/validator');

const router = express.Router();

/**
 * @openapi
 * /expenses:
 *   post:
 *     summary: Create a new expense for the authenticated user
 *     tags: [Expenses]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               description:
 *                 type: string
 *                 maxLength: 100
 *               category:
 *                 type: string
 *                 minLength: 1
 *               amount:
 *                 type: number
 *                 exclusiveMinimum: 0
 *             required: [description, category, amount]
 *     responses:
 *       200:
 *         description: The created expense
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Expense'
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       403:
 *         $ref: '#/components/responses/Forbidden'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */
router.post('/', isAuth, rbac('expenses', 'create'), validator('createExpense'), controller.create);

/**
 * @openapi
 * /expenses:
 *   get:
 *     summary: Return the authenticated user's expenses (superusers see all)
 *     tags: [Expenses]
 *     parameters:
 *       - in: query
 *         name: userId
 *         schema:
 *           $ref: '#/components/definitions/ObjectId'
 *         description: Filter by user ID (superusers only)
 *     responses:
 *       200:
 *         description: List of expenses
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Expense'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       403:
 *         $ref: '#/components/responses/Forbidden'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */
router.get('/', isAuth, rbac('expenses', 'read'), controller.getByUser);

router
  .route('/:id')
  /**
   * @openapi
   * /expenses/{id}:
   *   get:
   *     summary: Retrieve a single expense by ID
   *     tags: [Expenses]
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema:
   *           $ref: '#/components/definitions/ObjectId'
   *     responses:
   *       200:
   *         description: The requested expense
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Expense'
   *       401:
   *         $ref: '#/components/responses/Unauthorized'
   *       403:
   *         $ref: '#/components/responses/Forbidden'
   *       404:
   *         $ref: '#/components/responses/NotFound'
   *       500:
   *         $ref: '#/components/responses/ServerError'
   */
  .get(isAuth, rbac('expenses', 'read'), validator({ params: 'expenseId' }), controller.getById)
  /**
   * @openapi
   * /expenses/{id}:
   *   patch:
   *     summary: Update an expense (owner or superuser only)
   *     tags: [Expenses]
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema:
   *           $ref: '#/components/definitions/ObjectId'
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             properties:
   *               description:
   *                 type: string
   *                 maxLength: 100
   *               category:
   *                 type: string
   *                 minLength: 1
   *               amount:
   *                 type: number
   *                 exclusiveMinimum: 0
   *     responses:
   *       200:
   *         description: The updated expense
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Expense'
   *       400:
   *         $ref: '#/components/responses/BadRequest'
   *       401:
   *         $ref: '#/components/responses/Unauthorized'
   *       403:
   *         $ref: '#/components/responses/Forbidden'
   *       404:
   *         $ref: '#/components/responses/NotFound'
   *       500:
   *         $ref: '#/components/responses/ServerError'
   */
  .patch(
    isAuth,
    rbac('expenses', 'update'),
    validator({ body: 'updateExpense', params: 'expenseId' }),
    controller.update
  )
  /**
   * @openapi
   * /expenses/{id}:
   *   delete:
   *     summary: Soft-delete an expense (owner or superuser only)
   *     tags: [Expenses]
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema:
   *           $ref: '#/components/definitions/ObjectId'
   *     responses:
   *       200:
   *         description: Expense deleted successfully
   *       401:
   *         $ref: '#/components/responses/Unauthorized'
   *       403:
   *         $ref: '#/components/responses/Forbidden'
   *       404:
   *         $ref: '#/components/responses/NotFound'
   *       500:
   *         $ref: '#/components/responses/ServerError'
   */
  .delete(isAuth, rbac('expenses', 'delete'), validator({ params: 'expenseId' }), controller.delete);

module.exports = router;
