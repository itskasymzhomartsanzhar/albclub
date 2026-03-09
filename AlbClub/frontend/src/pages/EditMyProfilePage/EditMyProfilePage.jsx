import React, { useEffect, useMemo, useState } from 'react';
import { ChevronLeft } from 'lucide-react';
import Button from '../../components/molecules/Button/Button';
import './EditMyProfilePage.scss';

const EditMyProfilePage = ({
  myProfile,
  lookingForOptions = [],
  interestOptions = [],
  onSave,
  onAddPhoto,
  onSetPrimaryPhoto,
  onDeletePhoto,
  onBack,
}) => {
  const [formData, setFormData] = useState({
    first_name: myProfile?.first_name || '',
    last_name: myProfile?.last_name || '',
    age: myProfile?.age || '',
    city_name: myProfile?.city_name || '',
    city_country: myProfile?.city_country || '',
    city_state: myProfile?.city_state || '',
    bio: myProfile?.bio || '',
    looking_for_id: myProfile?.looking_for?.id || '',
    interest_ids: myProfile?.interests?.map((item) => item.id) || [],
  });
  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState('');
  const [cityQuery, setCityQuery] = useState(
    myProfile?.city_name ? `${myProfile.city_name}${myProfile.city_country ? `, ${myProfile.city_country}` : ''}` : ''
  );
  const [citySelected, setCitySelected] = useState(Boolean(myProfile?.city_name));
  const [cityError, setCityError] = useState('');

  useEffect(() => {
    if (!myProfile) return;
    setFormData({
      first_name: myProfile.first_name || '',
      last_name: myProfile.last_name || '',
      age: myProfile.age || '',
      city_name: myProfile.city_name || '',
      city_country: myProfile.city_country || '',
      city_state: myProfile.city_state || '',
      bio: myProfile.bio || '',
      looking_for_id: myProfile.looking_for?.id || '',
      interest_ids: myProfile.interests?.map((item) => item.id) || [],
    });
    setCityQuery(
      myProfile.city_name ? `${myProfile.city_name}${myProfile.city_country ? `, ${myProfile.city_country}` : ''}` : ''
    );
    setCitySelected(Boolean(myProfile.city_name));
    setCityError('');
  }, [myProfile]);

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleInterestToggle = (interest) => {
    setFormData(prev => ({
      ...prev,
      interest_ids: prev.interest_ids.includes(interest)
        ? prev.interest_ids.filter(i => i !== interest)
        : [...prev.interest_ids, interest]
    }));
  };

  const handleSave = async () => {
    if (cityQuery.trim() && !citySelected) {
      setCityError('Выберите город из списка');
      return;
    }
    const cleaned = {
      ...formData,
      age: formData.age === '' || formData.age === null ? null : Number(formData.age),
      looking_for_id: formData.looking_for_id === '' ? null : Number(formData.looking_for_id),
      interest_ids: Array.isArray(formData.interest_ids) ? formData.interest_ids : [],
    };
    await onSave(cleaned, photoFile);
    onBack();
  };

  const [citySuggestions, setCitySuggestions] = useState([]);
  const [cityLoading, setCityLoading] = useState(false);

  const handleCityInput = (value) => {
    setCityQuery(value);
    setFormData(prev => ({
      ...prev,
      city_name: '',
      city_country: '',
      city_state: '',
    }));
    setCitySelected(false);
    if (cityError) setCityError('');
  };

  const handleCitySelect = (city) => {
    setCityQuery(`${city.name}, ${city.country}`);
    setFormData(prev => ({
      ...prev,
      city_name: city.name,
      city_country: city.country,
      city_state: city.state || '',
    }));
    setCitySuggestions([]);
    setCitySelected(true);
    if (cityError) setCityError('');
  };

  useEffect(() => {
    const query = cityQuery.trim();
    if (query.length < 2) {
      setCitySuggestions([]);
      return;
    }
    const controller = new AbortController();
    const timeout = setTimeout(async () => {
      try {
        setCityLoading(true);
        const baseUrl = `https://photon.komoot.io/api/?q=${encodeURIComponent(query)}&limit=10`;
        let data = null;
        try {
          let response = await fetch(`${baseUrl}&lang=ru`, {
            signal: controller.signal,
            headers: { 'Accept-Language': 'ru' },
          });
          if (!response.ok && response.status === 400) {
            response = await fetch(baseUrl, {
              signal: controller.signal,
              headers: { 'Accept-Language': 'ru' },
            });
          }
          if (!response.ok) {
            setCitySuggestions([]);
            return;
          }
          data = await response.json();
        } catch (err) {
          if (err.name !== 'AbortError') {
            setCitySuggestions([]);
          }
          return;
        }
        const seen = new Set();
        const suggestions = ((data && data.features) || [])
          .map((feature) => {
            const props = feature.properties || {};
            const name =
              props['name:ru'] ||
              props.localname ||
              props.name_ru ||
              props.name ||
              props.city ||
              props.town ||
              props.village;
            const countryCode = (props.countrycode || '').toString().toUpperCase();
            const localizedCountry = countryCode && typeof Intl !== 'undefined' && Intl.DisplayNames
              ? new Intl.DisplayNames(['ru'], { type: 'region' }).of(countryCode)
              : null;
            const country = localizedCountry || props.country;
            if (!name || !country) return null;
            const placeType = props.osm_value || props.type || '';
            const placeKey = props.osm_key || '';
            const allowedTypes = new Set(['city', 'town', 'village', 'hamlet', 'locality']);
            if (placeKey === 'place' && placeType && !allowedTypes.has(placeType)) return null;
            const state = props.state || '';
            const key = `${name}-${country}-${state}`;
            if (seen.has(key)) return null;
            seen.add(key);
            return { id: key, name, country, state };
          })
          .filter(Boolean);
        setCitySuggestions(suggestions);
      } finally {
        setCityLoading(false);
      }
    }, 300);
    return () => {
      clearTimeout(timeout);
      controller.abort();
    };
  }, [cityQuery]);

  const handleChoosePhoto = (file) => {
    setPhotoFile(file);
    if (file) {
      const reader = new FileReader();
      reader.onload = () => setPhotoPreview(reader.result?.toString() || '');
      reader.readAsDataURL(file);
    } else {
      setPhotoPreview('');
    }
  };

  return (
    <div className="edit-profile-page">
      <div className="edit-profile-page__header">
        <button onClick={onBack} className="edit-profile-page__back">
          <ChevronLeft size={24} />
        </button>
        <h1 className="edit-profile-page__title">Редактировать анкету</h1>
      </div>

      <div className="edit-profile-page__content">
        <div className="edit-profile-form">
          <div className="edit-profile-form__group">
            <label className="edit-profile-form__label">Имя</label>
            <input
              type="text"
              className="edit-profile-form__input"
              value={formData.first_name}
              onChange={(e) => handleChange('first_name', e.target.value)}
              placeholder="Введите имя"
            />
          </div>

          <div className="edit-profile-form__group">
            <label className="edit-profile-form__label">Возраст</label>
            <input
              type="number"
              className="edit-profile-form__input"
              value={formData.age}
              min={2}
              max={101}
              onChange={(e) => {
                const value = e.target.value === '' ? '' : Math.min(101, Math.max(2, Number(e.target.value)));
                handleChange('age', value);
              }}
              placeholder="Введите возраст"
            />
          </div>

          <div className="edit-profile-form__group">
            <label className="edit-profile-form__label">Город</label>
            <div className="edit-profile-form__city">
              <input
                type="text"
                className="edit-profile-form__input"
                value={cityQuery}
                onChange={(e) => handleCityInput(e.target.value)}
                placeholder="Введите город"
              />
              {citySuggestions.length > 0 && (
                <div className="edit-profile-form__city-list">
                  {citySuggestions.map((city) => (
                    <button
                      key={city.id}
                      className="edit-profile-form__city-item"
                      onClick={() => handleCitySelect(city)}
                    >
                      {city.name}, {city.country}
                    </button>
                  ))}
                </div>
              )}
              {cityLoading && (
                <div className="edit-profile-form__city-loading">Поиск...</div>
              )}
              {cityError && (
                <div className="edit-profile-form__city-error">{cityError}</div>
              )}
            </div>
          </div>

          <div className="edit-profile-form__group">
            <label className="edit-profile-form__label">О себе</label>
            <textarea
              className="edit-profile-form__textarea"
              value={formData.bio}
              onChange={(e) => handleChange('bio', e.target.value)}
              placeholder="Расскажите о себе"
              rows="4"
              maxLength={200}
            />
            <div className="edit-profile-form__counter">{formData.bio.length}/200</div>
          </div>

          <div className="edit-profile-form__group">
            <label className="edit-profile-form__label">Ищу</label>
            <select
              className="edit-profile-form__input"
              value={formData.looking_for_id || ''}
              onChange={(e) => handleChange('looking_for_id', e.target.value ? Number(e.target.value) : '')}
            >
              <option value="">Выберите</option>
              {lookingForOptions.map((item) => (
                <option key={item.id} value={item.id}>{item.name}</option>
              ))}
            </select>
          </div>

          <div className="edit-profile-form__group">
            <label className="edit-profile-form__label">Интересы</label>
            <div className="edit-profile-form__interests">
              {interestOptions.map(interest => (
                <button
                  key={interest.id}
                  onClick={() => handleInterestToggle(interest.id)}
                  className={`edit-profile-form__interest ${
                    formData.interest_ids.includes(interest.id)
                      ? 'edit-profile-form__interest--active'
                      : ''
                  }`}
                >
                  {interest.name}
                </button>
              ))}
            </div>
          </div>

          <div className="edit-profile-form__group">
            <label className="edit-profile-form__label">Фотография</label>
            <div className="edit-profile-form__single-photo">
              <div className="edit-profile-form__photo-preview">
                {(photoPreview || myProfile?.photo_url) ? (
                  <img src={photoPreview || myProfile?.photo_url} alt="profile" />
                ) : (
                  <span>Нет фото</span>
                )}
              </div>
              <div className="edit-profile-form__photo-controls">
                <label className="edit-profile-form__file">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleChoosePhoto(e.target.files?.[0] || null)}
                  />
                  <span>Выбрать фото</span>
                </label>
                {myProfile?.photos?.length ? (
                  <button className="edit-profile-form__photo-delete" onClick={() => onDeletePhoto(myProfile.photos[0].id)}>
                    Удалить фото
                  </button>
                ) : null}
              </div>
            </div>
          </div>

          <div className="edit-profile-form__actions">
            <Button variant="primary" fullWidth onClick={handleSave}>
              Сохранить изменения
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EditMyProfilePage;
