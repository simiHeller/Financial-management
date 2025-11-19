import * as yup from "yup";



const strongPasswordRegex=/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?])[A-Za-z\d!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]{8,}$/;

// התחברות
export const LoginSchema = yup.object().shape({
  email: yup
    .string()
    .required("אימייל חובה")
    .email("האימייל לא תקין"),
  password: yup
  .string()
  .required("סיסמה חובה")
  .nullable()
  .test(
    "strong-if-provided",
    "Password must be at least 8 characters and include uppercase, lowercase, number and special character",      function (value) {
      if (!value) return true; 
      return strongPasswordRegex.test(value);
    }),
});

//הרשמה
export const RegisterSchema = yup.object().shape({
  firstName: yup
    .string()
    .required("שם פרטי חובה")
    .min(2, "At least 2 characters")
    .matches(/^[A-Za-z]+$/, "English letters only"),
  lastName: yup
    .string()
    .required("שם משפחה חובה")
    .min(2, "At least 2 characters")
    .matches(/^[A-Za-z]+$/, "English letters only"),
  email: yup
    .string()
    .required("אימייל חובה")
    .email("האימייל לא תקין"),
  password: yup
    .string()
    .required("סיסמה חובה")
    .nullable()
    .test(
      "strong-if-provided",
      "Password must be at least 8 characters and include uppercase, lowercase, number and special character",      function (value) {
        if (!value) return true; 
        return strongPasswordRegex.test(value);
      }
      ),
});

//profile
export const ProfileSchema = (showPasswordFields) =>
  yup.object().shape({
    firstName: yup
      .string()
      .required("First name is require")
      .min(2, "At least 2 characters")
      .matches(/^[A-Za-z]+$/, "English letters only"),

    lastName: yup
      .string()
      .required("Last name is require")
      .min(2, "At least 2 characters")
      .matches(/^[A-Za-z]+$/, "English letters only"),

    email: yup
      .string()
      .required("Email is require")
      .email("Invalid email address"),

    oldPassword: yup.string().when([], {
      is: () => showPasswordFields,
      then: (schema) => schema.required("Current password is required"),
      otherwise: (schema) => schema.notRequired(),
    }),

    newPassword: yup.string().when([], {
      is: () => showPasswordFields,
      then: (schema) =>
        schema
          .required("New password is required")
          .notOneOf(
            [yup.ref("oldPassword")],
            "New password must be different from current password"
          )
          .matches(
            strongPasswordRegex,
            "Password must be at least 8 characters and include uppercase, lowercase, number and special character"
          ),
      otherwise: (schema) => schema.notRequired(),
    }),

    confirmPassword: yup.string().when([], {
      is: () => showPasswordFields,
      then: (schema) =>
        schema
          .required("Please confirm your new password")
          .oneOf([yup.ref("newPassword")], "Passwords do not match"),
      otherwise: (schema) => schema.notRequired(),
    }),
  });
