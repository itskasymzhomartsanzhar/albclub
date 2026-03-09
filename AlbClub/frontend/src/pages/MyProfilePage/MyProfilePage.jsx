import React from 'react';
import { ChevronLeft, Edit } from 'lucide-react';
import './MyProfilePage.scss';

const MyProfilePage = ({ myProfile, onBack, onEdit }) => {
  return (
    <div className="my-profile-page">
      <div className="my-profile-page__header">
        <div className="my-profile-page__header-content">
          <button onClick={onBack} className="my-profile-page__back">
            <ChevronLeft size={24} />
          </button>
          <h1 className="my-profile-page__title">Моя анкета</h1>
        </div>
        <button onClick={onEdit} className="my-profile-page__edit">
          <Edit size={20} />
        </button>
      </div>

      <div className="my-profile-page__content">
        <div className="my-profile-card">
          <div className="my-profile-card__photo">
            {myProfile.photoUrl ? (
              <img src={myProfile.photoUrl} alt={myProfile.name} />
            ) : (
              <span>{(myProfile.name || '?').slice(0, 1)}</span>
            )}
          </div>

          <div className="my-profile-card__content">
            <h2 className="my-profile-card__name">{myProfile.name}{myProfile.age ? `, ${myProfile.age}` : ''}</h2>
            <p className="my-profile-card__location">{myProfile.city}</p>
            <p className="my-profile-card__bio">{myProfile.bio}</p>

            <div className="my-profile-card__section">
              <p className="my-profile-card__label">Ищу</p>
              <p className="my-profile-card__value">{myProfile.lookingFor}</p>
            </div>

            <div className="my-profile-card__tags">
              {myProfile.interests.map((interest, idx) => (
                <span key={idx} className="my-profile-card__tag">{interest}</span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MyProfilePage;
