// create controllers according to service functions

import status from "http-status";
import { catchAsync } from "../../shared/catchAsync";
import { sendResponse } from "../../shared/sendResponse";
import { CouponService } from "./coupons.service";
import { createCouponSchema } from "./coupons.validation";

const getAllCoupons = catchAsync(async (req, res) => {
    const coupons = await CouponService.getAllCoupons();

    sendResponse(res, {
        httpStatusCode: status.OK,
        success: true,
        message: "Coupons retrieved successfully.",
        data: coupons,
    });
});

const getCouponById = catchAsync(async (req, res) => {
    const { id } = req.params;
    const coupon = await CouponService.getCouponById(id as string);

    sendResponse(res, {
        httpStatusCode: status.OK,
        success: true,
        message: "Coupon retrieved successfully.",
        data: coupon,
    });
});

const updateCoupon = catchAsync(async (req, res) => {
    const { id } = req.params;
    const payload = req.body;

    const updatedCoupon = await CouponService.updateCoupon(
        id as string,
        payload,
    );

    sendResponse(res, {
        httpStatusCode: status.OK,
        success: true,
        message: "Coupon updated successfully.",
        data: updatedCoupon,
    });
});

const createCoupon = catchAsync(async (req, res) => {
    const payload = createCouponSchema.parse(req.body);

    const coupon = await CouponService.createCoupon(payload);

    sendResponse(res, {
        httpStatusCode: status.CREATED,
        success: true,
        message: "Coupon created successfully.",
        data: coupon,
    });
});

const deleteCoupon = catchAsync(async (req, res) => {
    const { id } = req.params;

    await CouponService.deleteCoupon(id as string);

    sendResponse(res, {
        httpStatusCode: status.OK,
        success: true,
        message: "Coupon deleted successfully.",
    });
});

export const CouponsController = {
    getAllCoupons,
    getCouponById,
    updateCoupon,
    createCoupon,
    deleteCoupon,
};
