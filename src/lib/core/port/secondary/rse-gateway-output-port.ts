import { ListRSEsDTO, ListRSEUsageDTO, RSEAttributeDTO, RSEDetailsDTO, RSEMutationDTO, RSEProtocolDTO } from '@/lib/core/dto/rse-dto';

export default interface RSEGatewayOutputPort {
    /**
     * Gets the details of the given RSE.
     * @param rucioAuthToken A valid Rucio Auth Token.
     * @param rseName The RSE to get.
     */
    getRSE(rucioAuthToken: string, rseName: string): Promise<RSEDetailsDTO>;

    /**
     * Lists all supported protocols for a given RSE.
     * @param rucioAuthToken A valid Rucio Auth Token.
     * @param rseName The RSE to list protocols for.
     */
    getRSEProtocols(rucioAuthToken: string, rseName: string): Promise<RSEProtocolDTO>;

    /**
     * Get all supported attributes for a given RSE.
     * @param rucioAuthToken A valid Rucio Auth Token.
     * @param rseName The RSE to list attributes for.
     */
    getRSEAttributes(rucioAuthToken: string, rseName: string): Promise<RSEAttributeDTO>;

    /**
     * Create RSE attribute.
     * @param rucioAuthToken A valid Rucio Auth Token.
     * @param rseName The RSE to create attribute for.
     * @param key Key of attribute to add.
     * @param value Value of attribute to add.
     */
    addRSEAttribute(rucioAuthToken: string, rseName: string, key: string, value: string): Promise<RSEMutationDTO>;

    /**
     * Delete RSE attribute.
     * @param rucioAuthToken A valid Rucio Auth Token.
     * @param rseName The RSE which attribute is going to be deleted.
     * @param key Key of the attribute to be deleted.
     */
    deleteRSEAttribute(rucioAuthToken: string, rseName: string, key: string): Promise<RSEMutationDTO>;

    /**
     * Streams the RSEs for the given RSE Expression.
     * @param rucioAuthToken A valid Rucio Auth Token.
     * @param rseExpression The RSE Expression to list RSEs for.
     */
    listRSEs(rucioAuthToken: string, rseExpression: string): Promise<ListRSEsDTO>;

    /**
     * Streams the current usage for a given RSE, one record per usage source.
     * @param rucioAuthToken A valid Rucio Auth Token.
     * @param rseName The RSE to list usage for.
     */
    getRSEUsage(rucioAuthToken: string, rseName: string): Promise<ListRSEUsageDTO>;
}
