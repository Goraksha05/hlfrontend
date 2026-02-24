// ImageCarouselModal.js
import React from 'react';

const ImageCarouselModal = ({ images, onClose }) => {
  return (
    <div
      className="modal d-block bg-dark bg-opacity-75"
      tabIndex="-1"
      style={{ zIndex: 1055 }}
    >
      <div className="modal-dialog modal-fullscreen">
        <div className="modal-content bg-black p-0">
          {/* Modal Header */}
          <div className="modal-header border-0">
            <button
              type="button"
              className="btn-close btn-close-white ms-auto"
              onClick={onClose}
              aria-label="Close"
            ></button>
          </div>

          {/* Carousel */}
          <div className="modal-body p-0">
            <div id="propertyImageCarousel" className="carousel slide" data-bs-ride="carousel">
              {/* Indicators */}
              <div className="carousel-indicators">
                {images.map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    data-bs-target="#propertyImageCarousel"
                    data-bs-slide-to={idx}
                    className={idx === 0 ? 'active' : ''}
                    aria-current={idx === 0 ? 'true' : undefined}
                    aria-label={`Slide ${idx + 1}`}
                  ></button>
                ))}
              </div>

              {/* Slides */}
              <div className="carousel-inner">
                {images.map((img, idx) => (
                  <div
                    key={idx}
                    className={`carousel-item ${idx === 0 ? 'active' : ''}`}
                  >
                    <img
                      src={img.url}
                      className="d-block w-100"
                      alt={`Property Slide ${idx + 1}`}
                      style={{
                        objectFit: 'contain',
                        maxHeight: '85vh',
                        width: '100%',
                        margin: '0 auto'
                      }}
                    />
                    <div className="carousel-caption d-none d-md-block">
                      <h5>{`Image ${idx + 1}`}</h5>
                    </div>
                  </div>
                ))}
              </div>

              {/* Controls */}
              <button
                className="carousel-control-prev"
                type="button"
                data-bs-target="#propertyImageCarousel"
                data-bs-slide="prev"
              >
                <span className="carousel-control-prev-icon" aria-hidden="true"></span>
                <span className="visually-hidden">Previous</span>
              </button>
              <button
                className="carousel-control-next"
                type="button"
                data-bs-target="#propertyImageCarousel"
                data-bs-slide="next"
              >
                <span className="carousel-control-next-icon" aria-hidden="true"></span>
                <span className="visually-hidden">Next</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ImageCarouselModal;
