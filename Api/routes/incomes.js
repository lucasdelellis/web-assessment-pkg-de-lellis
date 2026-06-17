/**
 * @openapi
 * tags:
 *  name: Incomes
 *  description: User incomes management
 */

/**
 * @openapi
 * components:
 *   schemas:
 *     Income:
 *       type: object
 *       properties:
 *         _id:
 *           $ref: '#/components/definitions/ObjectId'
 *         description:
 *           type: string
 *           maxLength: 100
 *           example: Monthly salary
 *         category:
 *           type: string
 *           example: Salary
 *         amount:
 *           type: number
 *           exclusiveMinimum: 0
 *           example: 2500.00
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
const controller = require('../controllers/incomes');
const { isAuth } = require('../middlewares/isAuth');
const rbac = require('../middlewares/rbac');
const { validator } = require('../middlewares/validator');

const router = express.Router();

/**
 * @openapi
 * /incomes:
 *   post:
 *     summary: Create a new income for the authenticated user
 *     tags: [Incomes]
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
 *         description: The created income
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Income'
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       403:
 *         $ref: '#/components/responses/Forbidden'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */
router.post('/', isAuth, rbac('incomes', 'create'), validator('createIncome'), controller.create);

/**
 * @openapi
 * /incomes:
 *   get:
 *     summary: Return the authenticated user's incomes (superusers see all)
 *     tags: [Incomes]
 *     parameters:
 *       - in: query
 *         name: userId
 *         schema:
 *           $ref: '#/components/definitions/ObjectId'
 *         description: Filter by user ID (superusers only)
 *     responses:
 *       200:
 *         description: List of incomes
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Income'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       403:
 *         $ref: '#/components/responses/Forbidden'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */
router.get('/', isAuth, rbac('incomes', 'read'), controller.getByUser);

router
  .route('/:id')
  /**
   * @openapi
   * /incomes/{id}:
   *   get:
   *     summary: Retrieve a single income by ID
   *     tags: [Incomes]
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema:
   *           $ref: '#/components/definitions/ObjectId'
   *     responses:
   *       200:
   *         description: The requested income
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Income'
   *       401:
   *         $ref: '#/components/responses/Unauthorized'
   *       403:
   *         $ref: '#/components/responses/Forbidden'
   *       404:
   *         $ref: '#/components/responses/NotFound'
   *       500:
   *         $ref: '#/components/responses/ServerError'
   */
  .get(isAuth, rbac('incomes', 'read'), validator({ params: 'incomeId' }), controller.getById)
  /**
   * @openapi
   * /incomes/{id}:
   *   patch:
   *     summary: Update an income (owner or superuser only)
   *     tags: [Incomes]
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
 *         description: The updated income
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Income'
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
    rbac('incomes', 'update'),
    validator({ body: 'updateIncome', params: 'incomeId' }),
    controller.update
  )
  /**
   * @openapi
   * /incomes/{id}:
   *   delete:
   *     summary: Soft-delete an income (owner or superuser only)
   *     tags: [Incomes]
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema:
   *           $ref: '#/components/definitions/ObjectId'
   *     responses:
   *       200:
   *         description: Income deleted successfully
   *       401:
   *         $ref: '#/components/responses/Unauthorized'
   *       403:
   *         $ref: '#/components/responses/Forbidden'
   *       404:
   *         $ref: '#/components/responses/NotFound'
   *       500:
   *         $ref: '#/components/responses/ServerError'
   */
  .delete(isAuth, rbac('incomes', 'delete'), validator({ params: 'incomeId' }), controller.delete);

module.exports = router;
