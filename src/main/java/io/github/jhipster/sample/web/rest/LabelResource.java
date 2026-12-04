package io.github.jhipster.sample.web.rest;

import io.github.jhipster.sample.domain.Label;
import io.github.jhipster.sample.repository.LabelRepository;
import io.github.jhipster.sample.service.dto.LabelDTO;
import io.github.jhipster.sample.service.mapper.LabelMapper;
import io.github.jhipster.sample.web.rest.errors.BadRequestAlertException;
import jakarta.persistence.EntityManager;
import jakarta.validation.ConstraintViolationException;
import jakarta.validation.Valid;
import jakarta.validation.Validator;
import java.net.URI;
import java.net.URISyntaxException;
import java.util.List;
import java.util.Objects;
import java.util.Optional;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import tech.jhipster.web.util.HeaderUtil;
import tech.jhipster.web.util.ResponseUtil;
import tools.jackson.core.JacksonException;
import tools.jackson.databind.ObjectMapper;
import tools.jackson.databind.node.ObjectNode;

/**
 * REST controller for managing {@link io.github.jhipster.sample.domain.Label}.
 */
@RestController
@RequestMapping("/api/labels")
@Transactional(rollbackFor = Exception.class)
public class LabelResource {

    private static final Logger LOG = LoggerFactory.getLogger(LabelResource.class);

    private static final String ENTITY_NAME = "label";

    @Value("${jhipster.clientApp.name:jhipsterSampleApplicationReact}")
    private String applicationName;

    private final LabelRepository labelRepository;

    private final LabelMapper labelMapper;

    private final ObjectMapper om;

    private final Validator validator;

    private final EntityManager em;

    public LabelResource(LabelRepository labelRepository, LabelMapper labelMapper, ObjectMapper om, Validator validator, EntityManager em) {
        this.labelRepository = labelRepository;
        this.labelMapper = labelMapper;
        this.om = om;
        this.validator = validator;
        this.em = em;
    }

    /**
     * {@code POST  /labels} : Create a new label.
     *
     * @param labelDTO the labelDTO to create.
     * @return the {@link ResponseEntity} with status {@code 201 (Created)} and with body the new labelDTO, or with status {@code 400 (Bad Request)} if the label already has an ID.
     * @throws URISyntaxException if the Location URI syntax is incorrect.
     */
    @PostMapping("")
    public ResponseEntity<LabelDTO> createLabel(@Valid @RequestBody LabelDTO labelDTO) throws URISyntaxException {
        LOG.debug("REST request to save Label : {}", labelDTO);
        if (labelDTO.getId() != null) {
            throw BadRequestAlertException.idexists(ENTITY_NAME);
        }
        Label label = labelMapper.toEntity(labelDTO);
        label = labelRepository.save(label);
        labelDTO = labelMapper.toDto(label);
        return ResponseEntity.created(new URI("/api/labels/" + labelDTO.getId()))
            .headers(HeaderUtil.createEntityCreationAlert(applicationName, true, ENTITY_NAME, labelDTO.getId().toString()))
            .body(labelDTO);
    }

    /**
     * {@code PUT  /labels/:id} : Updates an existing label.
     *
     * @param id the id of the labelDTO to save.
     * @param labelDTO the labelDTO to update.
     * @return the {@link ResponseEntity} with status {@code 200 (OK)} and with body the updated labelDTO,
     * or with status {@code 400 (Bad Request)} if the labelDTO is not valid,
     * or with status {@code 500 (Internal Server Error)} if the labelDTO couldn't be updated.
     * @throws URISyntaxException if the Location URI syntax is incorrect.
     */
    @PutMapping("/{id}")
    public ResponseEntity<LabelDTO> updateLabel(
        @PathVariable(value = "id", required = false) final Long id,
        @Valid @RequestBody LabelDTO labelDTO
    ) throws URISyntaxException {
        LOG.debug("REST request to update Label : {}, {}", id, labelDTO);
        if (labelDTO.getId() == null) {
            throw BadRequestAlertException.idnull(ENTITY_NAME);
        }
        if (!Objects.equals(id, labelDTO.getId())) {
            throw BadRequestAlertException.idinvalid(ENTITY_NAME);
        }

        if (!labelRepository.existsById(id)) {
            throw BadRequestAlertException.idnotfound(ENTITY_NAME);
        }

        Label label = labelMapper.toEntity(labelDTO);
        label = labelRepository.save(label);
        labelDTO = labelMapper.toDto(label);
        return ResponseEntity.ok()
            .headers(HeaderUtil.createEntityUpdateAlert(applicationName, true, ENTITY_NAME, labelDTO.getId().toString()))
            .body(labelDTO);
    }

    /**
     * {@code PATCH  /labels/:id} : Partial updates given fields of an existing label, field will ignore if it is null
     *
     * @param id the id of the labelDTO to save.
     * @param labelDTO the labelDTO to update.
     * @return the {@link ResponseEntity} with status {@code 200 (OK)} and with body the updated labelDTO,
     * or with status {@code 400 (Bad Request)} if the labelDTO is not valid,
     * or with status {@code 404 (Not Found)} if the labelDTO is not found,
     * or with status {@code 500 (Internal Server Error)} if the labelDTO couldn't be updated.
     * @throws URISyntaxException if the Location URI syntax is incorrect.
     */
    @PatchMapping(value = "/{id}", consumes = { "application/json", "application/merge-patch+json" })
    public ResponseEntity<LabelDTO> partialUpdateLabel(
        @PathVariable(value = "id", required = false) final Long id,
        @io.swagger.v3.oas.annotations.parameters.RequestBody(
            content = @io.swagger.v3.oas.annotations.media.Content(
                schema = @io.swagger.v3.oas.annotations.media.Schema(implementation = LabelDTO.class)
            )
        ) @RequestBody ObjectNode labelDTO
    ) throws URISyntaxException {
        LOG.debug("REST request to partially update Label : {}, {}", id, labelDTO);
        var idNode = labelDTO.remove("id");
        if (idNode == null || idNode.isNull()) {
            throw BadRequestAlertException.idnull(ENTITY_NAME);
        }
        if (!idNode.isIntegralNumber() || !idNode.canConvertToLong()) {
            throw BadRequestAlertException.idinvalid(ENTITY_NAME);
        }
        if (!Objects.equals(id, idNode.longValue())) {
            throw BadRequestAlertException.idinvalid(ENTITY_NAME);
        }

        return labelRepository
            .findById(id)
            .map(labelMapper::toDto)
            .map(existingLabel -> {
                try {
                    em.clear();
                    existingLabel = this.om.readerForUpdating(existingLabel).readValue(labelDTO);
                    var violations = validator.validate(existingLabel);
                    if (!violations.isEmpty()) {
                        throw new ConstraintViolationException(violations);
                    }
                    return existingLabel;
                } catch (JacksonException e) {
                    throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid label", e);
                }
            })
            .map(labelMapper::toEntity)
            .map(labelRepository::save)
            .map(labelMapper::toDto)
            .map(res ->
                ResponseEntity.ok()
                    .headers(HeaderUtil.createEntityUpdateAlert(applicationName, true, ENTITY_NAME, res.getId().toString()))
                    .body(res)
            )
            .orElseThrow(() -> BadRequestAlertException.idnotfound(ENTITY_NAME));
    }

    /**
     * {@code GET  /labels} : get all the Labels.
     *
     * @return the {@link ResponseEntity} with status {@code 200 (OK)} and the list of Labels in body.
     */
    @GetMapping("")
    public List<LabelDTO> getAllLabels() {
        LOG.debug("REST request to get all Labels");
        List<Label> labels = labelRepository.findAll();
        return labelMapper.toDto(labels);
    }

    /**
     * {@code GET  /labels/:id} : get the "id" label.
     *
     * @param id the id of the labelDTO to retrieve.
     * @return the {@link ResponseEntity} with status {@code 200 (OK)} and with body the labelDTO, or with status {@code 404 (Not Found)}.
     */
    @GetMapping("/{id}")
    public ResponseEntity<LabelDTO> getLabel(@PathVariable("id") Long id) {
        LOG.debug("REST request to get Label : {}", id);
        Optional<LabelDTO> labelDTO = labelRepository.findById(id).map(labelMapper::toDto);
        return ResponseUtil.wrapOrNotFound(labelDTO);
    }

    /**
     * {@code DELETE  /labels/:id} : delete the "id" label.
     *
     * @param id the id of the labelDTO to delete.
     * @return the {@link ResponseEntity} with status {@code 204 (NO_CONTENT)}.
     */
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteLabel(@PathVariable("id") Long id) {
        LOG.debug("REST request to delete Label : {}", id);
        labelRepository.deleteById(id);
        return ResponseEntity.noContent()
            .headers(HeaderUtil.createEntityDeletionAlert(applicationName, true, ENTITY_NAME, id.toString()))
            .build();
    }
}
