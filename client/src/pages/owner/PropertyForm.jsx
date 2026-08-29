import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useNavigate, useParams } from 'react-router-dom';
import { X, UploadCloud, Save } from 'lucide-react';
import { propertySchema } from '../../validations/schemas';
import { propertyService, buildPropertyFormData } from '../../services/propertyService';
import { useToast } from '../../context/ToastContext';
import { getErrorMessage } from '../../utils/formatters';
import { PROPERTY_TYPES, LISTING_TYPES, AMENITIES, AREA_UNITS } from '../../utils/constants';
import { PageSpinner, Spinner } from '../../components/common/LoadingSkeleton';

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const ALLOWED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
const MAX_IMAGES = 10;

export default function PropertyForm() {
  const { id } = useParams();
  const isEdit = !!id;
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [loadingProperty, setLoadingProperty] = useState(isEdit);
  const [existingImages, setExistingImages] = useState([]);
  const [newImages, setNewImages] = useState([]); // { file, previewUrl }
  const [selectedAmenities, setSelectedAmenities] = useState([]);
  const [imageError, setImageError] = useState('');

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(propertySchema), defaultValues: { areaUnit: 'sqft', bedrooms: 0, bathrooms: 0 } });

  useEffect(() => {
    if (!isEdit) return;
    propertyService
      .get(id)
      .then((res) => {
        const p = res.property;
        reset({
          title: p.title,
          description: p.description,
          price: p.price,
          propertyType: p.propertyType,
          listingType: p.listingType,
          bedrooms: p.bedrooms,
          bathrooms: p.bathrooms,
          area: p.area,
          areaUnit: p.areaUnit,
          address: p.address,
          city: p.city,
          state: p.state,
          pincode: p.pincode || '',
        });
        setExistingImages(p.images || []);
        setSelectedAmenities(p.amenities || []);
      })
      .catch((err) => showToast(getErrorMessage(err), 'error'))
      .finally(() => setLoadingProperty(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const totalImageCount = existingImages.length + newImages.length;

  const handleFileSelect = (e) => {
    const files = Array.from(e.target.files || []);
    setImageError('');

    if (totalImageCount + files.length > MAX_IMAGES) {
      setImageError(`You can upload a maximum of ${MAX_IMAGES} images.`);
      return;
    }

    const valid = [];
    for (const file of files) {
      if (!ALLOWED_TYPES.includes(file.type)) {
        setImageError('Only JPG, JPEG, PNG and WEBP images are allowed.');
        continue;
      }
      if (file.size > MAX_FILE_SIZE) {
        setImageError('Each image must be under 5MB.');
        continue;
      }
      valid.push({ file, previewUrl: URL.createObjectURL(file) });
    }
    setNewImages((prev) => [...prev, ...valid]);
    e.target.value = '';
  };

  const removeExistingImage = (url) => setExistingImages((prev) => prev.filter((i) => i !== url));
  const removeNewImage = (index) => setNewImages((prev) => prev.filter((_, i) => i !== index));

  const toggleAmenity = (amenity) => {
    setSelectedAmenities((prev) => (prev.includes(amenity) ? prev.filter((a) => a !== amenity) : [...prev, amenity]));
  };

  const onSubmit = async (data) => {
    if (totalImageCount === 0) {
      setImageError('At least one property image is required.');
      return;
    }
    setImageError('');

    const formData = buildPropertyFormData(
      { ...data, amenities: selectedAmenities },
      newImages.map((i) => i.file),
      isEdit ? existingImages : null
    );

    try {
      if (isEdit) {
        await propertyService.update(id, formData);
        showToast('Property updated successfully');
      } else {
        await propertyService.create(formData);
        showToast('Property created successfully and is pending approval');
      }
      navigate('/owner/dashboard');
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  if (loadingProperty) return <PageSpinner />;

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
      <h1 className="section-heading">{isEdit ? 'Edit property' : 'Add a new property'}</h1>
      <p className="mt-1 text-sm text-ink-light">{isEdit ? 'Changes will be sent for re-approval.' : 'Your listing will be reviewed before it goes live.'}</p>

      <form onSubmit={handleSubmit(onSubmit)} className="card mt-6 space-y-6 p-6">
        <div>
          <label className="label">Property title</label>
          <input {...register('title')} className="input" placeholder="e.g. 3 BHK Apartment in Vaishali Nagar" />
          {errors.title && <p className="mt-1 text-xs text-rust">{errors.title.message}</p>}
        </div>

        <div>
          <label className="label">Description</label>
          <textarea {...register('description')} rows={5} className="input resize-none" placeholder="Describe the property in detail..." />
          {errors.description && <p className="mt-1 text-xs text-rust">{errors.description.message}</p>}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="label">Property type</label>
            <select {...register('propertyType')} className="input">
              <option value="">Select type</option>
              {PROPERTY_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
            {errors.propertyType && <p className="mt-1 text-xs text-rust">{errors.propertyType.message}</p>}
          </div>
          <div>
            <label className="label">Listing type</label>
            <select {...register('listingType')} className="input">
              <option value="">Select listing type</option>
              {LISTING_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
            {errors.listingType && <p className="mt-1 text-xs text-rust">{errors.listingType.message}</p>}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div>
            <label className="label">Price (₹)</label>
            <input {...register('price')} type="number" className="input" min="1" />
            {errors.price && <p className="mt-1 text-xs text-rust">{errors.price.message}</p>}
          </div>
          <div>
            <label className="label">Bedrooms</label>
            <input {...register('bedrooms')} type="number" className="input" min="0" />
          </div>
          <div>
            <label className="label">Bathrooms</label>
            <input {...register('bathrooms')} type="number" className="input" min="0" />
          </div>
          <div>
            <label className="label">Area unit</label>
            <select {...register('areaUnit')} className="input">
              {AREA_UNITS.map((u) => (
                <option key={u} value={u}>
                  {u}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="label">Area</label>
          <input {...register('area')} type="number" className="input" min="1" />
          {errors.area && <p className="mt-1 text-xs text-rust">{errors.area.message}</p>}
        </div>

        <div>
          <label className="label">Address</label>
          <input {...register('address')} className="input" />
          {errors.address && <p className="mt-1 text-xs text-rust">{errors.address.message}</p>}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className="label">City</label>
            <input {...register('city')} className="input" />
            {errors.city && <p className="mt-1 text-xs text-rust">{errors.city.message}</p>}
          </div>
          <div>
            <label className="label">State</label>
            <input {...register('state')} className="input" />
            {errors.state && <p className="mt-1 text-xs text-rust">{errors.state.message}</p>}
          </div>
          <div>
            <label className="label">Pincode</label>
            <input {...register('pincode')} className="input" />
          </div>
        </div>

        <div>
          <label className="label">Amenities</label>
          <div className="flex flex-wrap gap-2">
            {AMENITIES.map((a) => (
              <button
                key={a}
                type="button"
                onClick={() => toggleAmenity(a)}
                className={`rounded-full border px-3 py-1.5 text-xs ${
                  selectedAmenities.includes(a)
                    ? 'border-brass bg-brass/10 text-brass-dark dark:text-brass-light'
                    : 'border-stone-dark text-ink-light dark:border-white/15'
                }`}
              >
                {a}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="label">Property images</label>
          <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-stone-dark px-4 py-8 text-center hover:border-brass dark:border-white/15">
            <UploadCloud className="h-6 w-6 text-ink-light" />
            <span className="mt-2 text-sm text-ink-light">Click to upload JPG, PNG or WEBP (max 5MB each)</span>
            <input type="file" accept="image/jpeg,image/jpg,image/png,image/webp" multiple className="hidden" onChange={handleFileSelect} />
          </label>
          {imageError && <p className="mt-1 text-xs text-rust">{imageError}</p>}

          {(existingImages.length > 0 || newImages.length > 0) && (
            <div className="mt-4 grid grid-cols-3 gap-3 sm:grid-cols-4">
              {existingImages.map((url) => (
                <div key={url} className="group relative aspect-square overflow-hidden rounded-lg">
                  <img src={url} alt="" className="h-full w-full object-cover" />
                  <button
                    type="button"
                    onClick={() => removeExistingImage(url)}
                    aria-label="Remove image"
                    className="absolute right-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-ink/70 text-white opacity-0 transition-opacity group-hover:opacity-100"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
              {newImages.map((img, i) => (
                <div key={i} className="group relative aspect-square overflow-hidden rounded-lg">
                  <img src={img.previewUrl} alt="" className="h-full w-full object-cover" />
                  <button
                    type="button"
                    onClick={() => removeNewImage(i)}
                    aria-label="Remove image"
                    className="absolute right-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-ink/70 text-white opacity-0 transition-opacity group-hover:opacity-100"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="flex gap-3">
          <button type="submit" disabled={isSubmitting} className="btn-primary flex items-center gap-2">
            {isSubmitting ? <Spinner /> : <Save className="h-4 w-4" />} {isEdit ? 'Save changes' : 'Submit for review'}
          </button>
          <button type="button" onClick={() => navigate('/owner/dashboard')} className="btn-secondary">
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
