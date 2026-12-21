import { Button, Input, Message, Dropdown } from '@konkuk-icteam-fe/design-system/ui';
import type { Organization } from '../../../_apis/organizations';
import FormField from '../../../_components/FormField';
import type { SignupFormState } from '../../_hooks/useSignupForm';
import { cn } from '@konkuk-icteam-fe/design-system/cn';

type ProfileStepProps = Pick<SignupFormState, 'formValues' | 'formErrors' | 'formHandlers'> & {
  organizations: Organization[];
  isSubmitting: boolean;
};

export default function ProfileStep({
  formValues,
  formErrors,
  formHandlers,
  organizations,
  isSubmitting,
}: ProfileStepProps) {
  return (
    <>
      <FormField label='이름' htmlFor='name' error={formErrors.name}>
        <Input
          id='name'
          name='name'
          value={formValues.name}
          onChange={(event) => formHandlers.updateName(event.target.value)}
          autoComplete='name'
          placeholder='이름을 입력해 주세요'
          hasError={formErrors.name !== undefined}
          aria-invalid={formErrors.name !== undefined}
          aria-describedby='name-error'
        />
      </FormField>

      <div className='flex flex-col gap-[0.8rem]'>
        <span id='organization-label' className='font-14-bd text-black'>
          근무 부서
        </span>
        <div className='flex flex-col'>
          <OrganizationSelect
            id='organization'
            organizations={organizations}
            value={formValues.organizationId}
            onChange={formHandlers.updateOrganization}
            labelId='organization-label'
            errorId='organization-error'
            hasError={formErrors.organizationId !== undefined}
          />
          <Message id='organization-error' message={formErrors.organizationId} variant='error' />
        </div>
      </div>

      <Button type='submit' color='black' isLoading={isSubmitting}>
        가입하기
      </Button>
    </>
  );
}

type OrganizationSelectProps = {
  id: string;
  organizations: Organization[];
  value: number | undefined;
  onChange: (organizationId: number) => void;
  labelId: string;
  errorId: string;
  hasError: boolean;
};

const OrganizationSelect = ({
  id,
  organizations,
  value,
  onChange,
  labelId,
  errorId,
  hasError,
}: OrganizationSelectProps) => {
  const selectedName =
    organizations.find(({ organizationId }) => organizationId === value)?.name ?? '';

  const handleNameChange = (name: string) => {
    const selected = organizations.find((organization) => organization.name === name);
    if (selected) onChange(selected.organizationId);
  };

  return (
    <div
      id={id}
      role='group'
      aria-labelledby={labelId}
      aria-describedby={errorId}
      className='relative z-10'
    >
      <Dropdown
        options={organizations.map(({ name }) => name)}
        value={selectedName}
        onChange={handleNameChange}
        placeholder='근무 부서를 골라 주세요'
        triggerClassName={cn(hasError && 'border-red focus:border-red')}
        optionWrapperClassName='max-h-[16.8rem]'
      />
    </div>
  );
};
