// src/app/config/cloudinary.folders.ts

const ROOT = "spark-ecommerce"; // <-- your project's root folder

export const CloudinaryFolders = {
    brand: {
        brandLogo: `${ROOT}/brand/brandLogo`,
        // authoritySign: `${ROOT}/employees/AuthoritySign`,
        // employeeSign: `${ROOT}/employees/EmoloyeeSign`,
        // experience: `${ROOT}/employees/Experience`,
    },
    category: {
        categoryImg: `${ROOT}/categories/categoryImg`,
    },
    banner: {
        bannerImage: `${ROOT}/banners/bannerImages`,
    },
    student: {
        profile: `${ROOT}/students/profile`,
        studentSign: `${ROOT}/students/studentSign`,
        guardianSign: `${ROOT}/students/guardianSign`,
        authoritySign: `${ROOT}/students/AuthoritySign`,
    },
    product: {
        productImage: `${ROOT}/products/productImages`,
        variantImage: `${ROOT}/products/variantImages`,
    },
    // add more as your project grows
} as const;
