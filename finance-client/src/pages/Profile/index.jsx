import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { useAuth } from 'context/AuthContext';
import { updateUser } from 'api/authApi';
import { ProfileSchema } from 'validations/authSchemas';
import { useMemo } from 'react';

const Profile = () => {
  const { user, setUser } = useAuth();
  const [message, setMessage] = useState('');
  const [originalData, setOriginalData] = useState(null);
  const [showPasswordFields, setShowPasswordFields] = useState(false);
  const schema = useMemo(() => ProfileSchema(showPasswordFields), [showPasswordFields]);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: yupResolver(schema),
    mode: 'onChange',
    defaultValues: {
      firstName: '',
      lastName: '',
      email: '',
      oldPassword: '',
      newPassword: '',
      confirmPassword: '',
    },
  });

  const values = watch();

  useEffect(() => {
    if (user) {
      const initial = {
        firstName: user.firstName || '',
        lastName: user.lastName || '',
        email: user.email || '',
        oldPassword: '',
        newPassword: '',
        confirmPassword: '',
      };

      reset(initial);
      setOriginalData({
        firstName: initial.firstName,
        lastName: initial.lastName,
        email: initial.email,
      });
    }
  }, [user, reset]);

  if (!originalData) return <p>טוען...</p>;

  const hasProfileChanges =
    values.firstName !== originalData.firstName ||
    values.lastName !== originalData.lastName ||
    values.email !== originalData.email;

  const hasPasswordChanges =
    !!values.oldPassword || !!values.newPassword || !!values.confirmPassword;

  const hasChanges = hasProfileChanges || hasPasswordChanges;

  const handleTogglePassword = () => {
    setShowPasswordFields((prev) => {
      const next = !prev;

      if (!next) {
        reset(
          {
            ...values,
            oldPassword: '',
            newPassword: '',
            confirmPassword: '',
          },
          { keepErrors: false, keepDirty: true }
        );
        setMessage('');
      }

      return next;
    });
  };

  const onSubmit = async (data) => {
    setMessage('');
    if (!hasChanges) return;

    const updateData = {
      firstName: data.firstName,
      lastName: data.lastName,
      email: data.email,
    };
    if (data.newPassword) {
      updateData.oldPassword = data.oldPassword;
      updateData.password = data.newPassword; 
    }

    try {
      const res = await updateUser(updateData);
      const updatedUser = res.data || res; 

      setUser(updatedUser);

      const initial = {
        firstName: updatedUser.firstName || '',
        lastName: updatedUser.lastName || '',
        email: updatedUser.email || '',
        oldPassword: '',
        newPassword: '',
        confirmPassword: '',
      };

      reset(initial, { keepErrors: false, keepDirty: false });
      setOriginalData({
        firstName: initial.firstName,
        lastName: initial.lastName,
        email: initial.email,
      });

      setShowPasswordFields(false);
      setMessage('The details were updated successfully');
    } catch (err) {
      console.error('Error updating user:', err);
      const backendMessage = err.response?.data?.message;

      if (backendMessage?.includes('email')) {
        setError('email', { type: 'server', message: backendMessage });
      } else if (
        backendMessage?.toLowerCase().includes('old password') ||
        backendMessage?.includes('Current password')
      ) {
        setError('oldPassword', { type: 'server', message: backendMessage });
        setShowPasswordFields(true);
      } else {
        setMessage(backendMessage || 'An error occurred while updating user information');
      }
    }
  };
  return (
    <div className="auth-container">
      <form className="auth-form profile-form" onSubmit={handleSubmit(onSubmit)}>
        <h1 className="form-title">
         Hello {originalData.firstName} {originalData.lastName}
        </h1>
        <p className="form-subtitle">Here you can update your account details and password</p>

        <div className="form-group">
          <label>First Name</label>
          <input type="text" placeholder="First Name" {...register('firstName') } className={errors.firstName ? "error" : ""} />
          {errors.firstName && <span className="error">{errors.firstName.message}</span>}
        </div>

        <div className="form-group">
          <label>Last Name</label>
          <input type="text" placeholder="Last Name" {...register('lastName')} />
          {errors.lastName && <span className="error">{errors.lastName.message}</span>}
        </div>

        <div className="form-group">
          <label>Email</label>
          <input type="email" placeholder="Email" {...register('email')} />
          {errors.email && <span className="error">{errors.email.message}</span>}
        </div>


          <button
            type="button"
            onClick={handleTogglePassword}
            className="bt"
          >
            {showPasswordFields ? 'Cancel password change' : 'Do you want to update your password?'}
          </button>
          <br></br>
          <br></br>

        {showPasswordFields && (
          <div id="password-fields">
            <div className="form-group">
              <label>Current Password</label>
              <input
                type="password"
                {...register('oldPassword')}
                placeholder="Current Password"
              />
              {errors.oldPassword && (
                <span className="error">{errors.oldPassword.message}</span>
              )}
            </div>

            <div className="form-group">
              <label>New Password</label>
              <input type="password" placeholder="New Password" {...register('newPassword')} />
              {errors.newPassword && (
                <span className="error">{errors.newPassword.message}</span>
              )}
            </div>

            <div className="form-group">
              <label>Confirm New Password</label>
              <input type="password" placeholder="Confirm New Password" {...register('confirmPassword')} />
              {errors.confirmPassword && (
                <span className="error">{errors.confirmPassword.message}</span>
              )}
            </div>
          </div>
        )}

        {message && <div className="form-message">{message}</div>}

        <button
          type="submit"
          className={`btn btn-primary ${(!hasChanges || isSubmitting) ? 'btn-disabled' : ''}`}
          disabled={!hasChanges || isSubmitting}
        >
          {isSubmitting ? 'Saving...' : 'Save changes'}
        </button>
      </form>
    </div>
  );
};

export default Profile;

