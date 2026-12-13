import { Form, useActionData, useNavigation } from 'react-router';
import type { createProductAction } from '../actions/createProductAction';

const CreateApiProduct = () => {
  const data = useActionData<typeof createProductAction>();
  const navigation = useNavigation();

  const errors = data?.success === false ? data.errors : undefined;

  const isBusy = navigation.state !== 'idle';

  return (
    <>
      <Form method='post' noValidate>
        <div>
          <label htmlFor='title'>Title</label>
          <input
            id='title'
            name='title'
            type='text'
            aria-invalid={Boolean(errors?.title)}
            aria-describedby={errors?.title ? 'title-error' : undefined}
          />
          {errors?.title && (
            <p id='title-error' role='alert' style={{ color: 'red' }}>
              {errors.title}
            </p>
          )}
        </div>

        <div>
          <label htmlFor='price'>Price</label>
          <input
            id='price'
            name='price'
            type='number'
            min='0.01'
            step='0.01'
            aria-invalid={Boolean(errors?.price)}
            aria-describedby={errors?.price ? 'price-error' : undefined}
          />
          {errors?.price && (
            <p id='price-error' role='alert' style={{ color: 'red' }}>
              {errors.price}
            </p>
          )}
        </div>

        <div>
          <label htmlFor='description'>Description</label>
          <textarea
            id='description'
            name='description'
            aria-invalid={Boolean(errors?.description)}
            aria-describedby={
              errors?.description ? 'description-error' : undefined
            }
          />
          {errors?.description && (
            <p id='description-error' role='alert' style={{ color: 'red' }}>
              {errors.description}
            </p>
          )}
        </div>

        <button type='submit' disabled={isBusy}>
          {navigation.state === 'submitting'
            ? 'Creating product...'
            : navigation.state === 'loading'
              ? 'Finishing...'
              : 'Create product'}
        </button>
      </Form>
      {data?.success === true && (
        <div
          role='status'
          style={{ color: 'green', border: '4px solid green' }}
        >
          <p>Product created sucessfully</p>
          <p>Submitted title: {String(data.product.title)}</p>
          <p>Submitted price: {String(data.product.price)}</p>
          <p>Submitted description: {String(data.product.description)}</p>
        </div>
      )}
    </>
  );
};

export default CreateApiProduct;
